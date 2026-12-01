'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { Readable } = require('node:stream');
const vm = require('node:vm');
const { ServerSentEventError, parseServerSentEvents } = require('../src/sse.cjs');

function byteChunks(text, chunkSizes = [text.length]) {
  const bytes = Buffer.from(text, 'utf8');
  const chunks = [];
  let offset = 0;

  for (const size of chunkSizes) {
    if (offset >= bytes.length) {
      break;
    }
    chunks.push(bytes.subarray(offset, Math.min(offset + size, bytes.length)));
    offset += size;
  }

  if (offset < bytes.length) {
    chunks.push(bytes.subarray(offset));
  }

  return asyncChunks(chunks);
}

async function* asyncChunks(chunks) {
  for (const chunk of chunks) {
    yield chunk;
  }
}

async function collect(source, options) {
  const events = [];
  for await (const event of parseServerSentEvents(source, options)) {
    events.push(event);
  }
  return events;
}

test('parses multiline data, event names, ids, and persistent retry delays', async () => {
  const source = byteChunks(
    'id: 42\nretry: 2500\nevent: update\ndata: first\ndata: second\n\n' +
    'data: next\n\n'
  );

  assert.deepEqual(await collect(source), [
    { type: 'update', data: 'first\nsecond', lastEventId: '42', retry: 2500 },
    { type: 'message', data: 'next', lastEventId: '42', retry: 2500 }
  ]);
});

test('handles CR, LF, and CRLF even when CRLF is split across chunks', async () => {
  const source = byteChunks('data: one\r\ndata: two\rdata: three\n\n', [10, 1, 2, 1, 1, 4]);
  assert.deepEqual(await collect(source), [
    { type: 'message', data: 'one\ntwo\nthree', lastEventId: '' }
  ]);
});

test('strips a leading UTF-8 BOM and decodes characters split across chunks', async () => {
  const bytes = Buffer.from('\uFEFFdata: café 🐈\n\n', 'utf8');
  const chunks = [];

  for (let index = 0; index < bytes.length; index += 1) {
    chunks.push(bytes.subarray(index, index + 1));
  }

  assert.deepEqual(await collect(asyncChunks(chunks)), [
    { type: 'message', data: 'café 🐈', lastEventId: '' }
  ]);
});

test('decodes large chunks in bounded windows across a split UTF-8 sequence', async () => {
  const prefixLength = 16 * 1024 - 2;
  const prefix = 'data: ' + 'a'.repeat(prefixLength - Buffer.byteLength('data: '));
  const bytes = Buffer.from(prefix + '🐈\n\n', 'utf8');

  assert.equal(Buffer.byteLength(prefix), prefixLength);
  assert.deepEqual(await collect(asyncChunks([bytes])), [
    { type: 'message', data: 'a'.repeat(prefixLength - 6) + '🐈', lastEventId: '' }
  ]);
});

test('yields before decoding later windows from one oversized source chunk', async () => {
  let decodedWindows = 0;
  class TrackedView extends Uint8Array {
    constructor(...args) {
      super(...args);
      decodedWindows += 1;
    }
  }
  class ObservedChunk extends Uint8Array {
    static get [Symbol.species]() {
      return TrackedView;
    }
  }

  const chunk = new ObservedChunk(Buffer.from(
    'data: first\n\n' + 'x'.repeat(32 * 1024),
    'utf8'
  ));
  const iterator = parseServerSentEvents(asyncChunks([chunk]));

  try {
    assert.deepEqual(await iterator.next(), {
      done: false,
      value: { type: 'message', data: 'first', lastEventId: '' }
    });
    assert.equal(decodedWindows, 1, 'only the first 16 KiB window is decoded before yielding');
  } finally {
    await iterator.return();
  }
});

test('ignores comments and unknown fields and does not dispatch empty data-less blocks', async () => {
  const source = byteChunks(
    ': keep-alive\nunknown: ignored\nid: 7\n\n' +
    'data:\n\n' +
    'data: visible\n\n'
  );

  assert.deepEqual(await collect(source), [
    { type: 'message', data: '', lastEventId: '7' },
    { type: 'message', data: 'visible', lastEventId: '7' }
  ]);
});

test('ignores id values containing NUL and invalid retry values', async () => {
  const source = byteChunks(
    'id: valid\n\n' +
    'id: invalid\u0000id\nretry: 2x\nretry: 9007199254740992\ndata: retained\n\n'
  );

  assert.deepEqual(await collect(source), [
    { type: 'message', data: 'retained', lastEventId: 'valid' }
  ]);
});

test('does not dispatch an event lacking the terminating blank line', async () => {
  const source = byteChunks('data: complete-looking-but-unterminated');
  assert.deepEqual(await collect(source), []);
});

test('enforces line and event byte limits', async () => {
  await assert.rejects(
    collect(byteChunks('data: 123456\n\n'), { maxLineLength: 8 }),
    (error) => error instanceof ServerSentEventError && error.code === 'CHATJS_SSE_LINE_LIMIT'
  );

  await assert.rejects(
    collect(byteChunks('data: 123456\n\n'), { maxEventBytes: 5 }),
    (error) => error instanceof ServerSentEventError && error.code === 'CHATJS_SSE_EVENT_LIMIT'
  );
});

test('validates source, chunks, and parser options', async () => {
  await assert.rejects(
    collect(null),
    (error) => error instanceof ServerSentEventError && error.code === 'CHATJS_SSE_INVALID_INPUT'
  );

  await assert.rejects(
    collect(asyncChunks(['data: not bytes\\n\\n'])),
    (error) => error instanceof ServerSentEventError && error.code === 'CHATJS_SSE_INVALID_CHUNK'
  );

  await assert.rejects(
    collect(byteChunks(''), { maxEventBytes: 0 }),
    (error) => error instanceof ServerSentEventError && error.code === 'CHATJS_SSE_INVALID_OPTIONS'
  );

  await assert.rejects(
    collect(byteChunks(''), null),
    (error) => error instanceof ServerSentEventError && error.code === 'CHATJS_SSE_INVALID_OPTIONS'
  );
});

test('aborts a pending read and returns the underlying iterator', async () => {
  const controller = new AbortController();
  let returned = false;

  const source = {
    [Symbol.asyncIterator]() {
      return {
        next() {
          return new Promise(() => {});
        },
        async return() {
          returned = true;
          return { done: true };
        }
      };
    }
  };

  const pending = collect(source, { signal: controller.signal });
  setImmediate(() => controller.abort());

  await assert.rejects(
    pending,
    (error) => error instanceof ServerSentEventError && error.code === 'CHATJS_SSE_ABORTED'
  );
  assert.equal(returned, true);
});

test('breaking iteration returns promptly when iterator.return() never settles', {
  timeout: 1500
}, async () => {
  let firstRead = true;
  let returnCalled = false;
  const source = {
    [Symbol.asyncIterator]() {
      return {
        next() {
          if (firstRead) {
            firstRead = false;
            return { value: Buffer.from('data: first\n\n'), done: false };
          }
          return new Promise(() => {});
        },
        return() {
          returnCalled = true;
          return new Promise(() => {});
        }
      };
    }
  };

  const consume = (async () => {
    for await (const event of parseServerSentEvents(source)) {
      assert.equal(event.data, 'first');
      break;
    }
  })();

  let timeout;
  try {
    await Promise.race([
      consume,
      new Promise((_, reject) => {
        timeout = setTimeout(
          () => reject(new Error('Consumer break waited for a non-cooperative iterator.return().')),
          1000
        );
      })
    ]);
  } finally {
    clearTimeout(timeout);
  }

  assert.equal(returnCalled, true);
});


test('counts empty data-field framing toward the event byte limit', async () => {
  const source = byteChunks('data:\\ndata:\\ndata:\\n\\n');
  await assert.rejects(
    collect(source, { maxEventBytes: 10 }),
    (error) => error instanceof ServerSentEventError && error.code === 'CHATJS_SSE_EVENT_LIMIT'
  );
});


test('accepts Uint8Array chunks created in another Node VM realm', async () => {
  const foreignBytes = vm.runInNewContext(
    'new Uint8Array([100, 97, 116, 97, 58, 32, 99, 114, 111, 115, 115, 45, 114, 101, 97, 108, 109, 10, 10])'
  );
  const foreignClampedBytes = vm.runInNewContext('new Uint8ClampedArray([1, 2, 3])');

  assert.equal(foreignBytes instanceof Uint8Array, false);
  assert.deepEqual(await collect(asyncChunks([foreignBytes])), [
    { type: 'message', data: 'cross-realm', lastEventId: '' }
  ]);

  await assert.rejects(
    collect(asyncChunks([foreignClampedBytes])),
    (error) => error instanceof ServerSentEventError && error.code === 'CHATJS_SSE_INVALID_CHUNK'
  );
});

test('accepts Node.js Readable and WHATWG ReadableStream byte sources', async () => {
  const nodeSource = Readable.from([
    Buffer.from('data: node stream\n\n')
  ]);
  assert.deepEqual(await collect(nodeSource), [
    { type: 'message', data: 'node stream', lastEventId: '' }
  ]);

  const webSource = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('data: web stream\n\n'));
      controller.close();
    }
  });
  assert.deepEqual(await collect(webSource), [
    { type: 'message', data: 'web stream', lastEventId: '' }
  ]);
});

test('removes the abort listener after normal completion and cancellation', async () => {
  async function observeSignalCleanup(run) {
    const controller = new AbortController();
    const added = [];
    const removed = [];
    const originalAdd = controller.signal.addEventListener;
    const originalRemove = controller.signal.removeEventListener;

    controller.signal.addEventListener = function (type, listener, options) {
      if (type === 'abort') added.push(listener);
      return originalAdd.call(this, type, listener, options);
    };
    controller.signal.removeEventListener = function (type, listener, options) {
      if (type === 'abort') removed.push(listener);
      return originalRemove.call(this, type, listener, options);
    };

    await run(controller);
    assert.equal(added.length, 1, 'one abort listener is registered');
    assert.deepEqual(removed, added, 'the registered abort listener is removed');
  }

  await observeSignalCleanup(async (controller) => {
    assert.deepEqual(await collect(asyncChunks([]), { signal: controller.signal }), []);
  });

  await observeSignalCleanup(async (controller) => {
    const source = {
      [Symbol.asyncIterator]() {
        return {
          next() {
            return new Promise(() => {});
          },
          return() {
            return { done: true };
          }
        };
      }
    };
    const pending = collect(source, { signal: controller.signal });
    await new Promise((resolve) => setImmediate(resolve));
    controller.abort();
    await assert.rejects(
      pending,
      (error) => error instanceof ServerSentEventError && error.code === 'CHATJS_SSE_ABORTED'
    );
  });
});

test('does not acquire a source iterator when the signal is already aborted', async () => {
  const controller = new AbortController();
  let iteratorCreated = false;
  controller.abort();

  const source = {
    [Symbol.asyncIterator]() {
      iteratorCreated = true;
      return {
        async next() {
          return { done: true };
        }
      };
    }
  };

  await assert.rejects(
    collect(source, { signal: controller.signal }),
    (error) => error instanceof ServerSentEventError && error.code === 'CHATJS_SSE_ABORTED'
  );
  assert.equal(iteratorCreated, false);
});


test('counts each UTF-8 field line once at the maxEventBytes boundary', async () => {
  const line = 'data: café';
  const byteLength = Buffer.byteLength(line, 'utf8');

  assert.deepEqual(
    await collect(byteChunks(line + '\n\n'), { maxEventBytes: byteLength }),
    [{ type: 'message', data: 'café', lastEventId: '' }]
  );
});

test('abort does not wait for a non-cooperative pending read or iterator.return()', {
  timeout: 1500
}, async () => {
  const controller = new AbortController();
  let returnCalled = false;

  const source = {
    [Symbol.asyncIterator]() {
      return {
        next() {
          return new Promise(() => {});
        },
        return() {
          returnCalled = true;
          return new Promise(() => {});
        }
      };
    }
  };

  const pending = collect(source, { signal: controller.signal });
  await new Promise((resolve) => setImmediate(resolve));
  controller.abort();

  await assert.rejects(
    pending,
    (error) => error instanceof ServerSentEventError && error.code === 'CHATJS_SSE_ABORTED'
  );
  assert.equal(returnCalled, true);
});

test('a failing iterator.return() does not replace the original parse error', async () => {
  let returnCalled = false;
  const source = {
    [Symbol.asyncIterator]() {
      return {
        async next() {
          return { value: 'not bytes', done: false };
        },
        return() {
          returnCalled = true;
          throw new Error('cleanup failed');
        }
      };
    }
  };

  await assert.rejects(
    collect(source),
    (error) => error instanceof ServerSentEventError && error.code === 'CHATJS_SSE_INVALID_CHUNK'
  );
  assert.equal(returnCalled, true);
});
