'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  AndroidConversationEventError,
  createAndroidConversationEventDecoder,
  decodeAndroidConversationStream,
  buildAndroidConversationResumeRequest,
  isAndroidConversationCloseAfterText,
  nextAndroidConversationHandoffCount,
  dispatchAndroidConversationUpdate,
  consumeAndroidConversationStream,
  decodeDeltaPath,
  applyAndroidConversationDelta,
  AndroidConversationResponseProcessor
} = require('../src/chatgpt/android-conversation-event-decoder.cjs');

function event(value) {
  return { type: 'message', data: typeof value === 'string' ? value : JSON.stringify(value), lastEventId: '' };
}

async function* bytes(...chunks) {
  for (const chunk of chunks) yield Buffer.from(chunk);
}

test('[DONE] completes without incrementing the event offset', () => {
  const decoder = createAndroidConversationEventDecoder({ eventOffset: 7 });
  assert.deepEqual(decoder.decode(event('[DONE]')), {
    complete: true,
    terminal: 'done',
    eventOffset: 7
  });
  assert.equal(decoder.eventOffset, 7);
});

test('message_stream_complete increments offset and terminates', () => {
  const decoder = createAndroidConversationEventDecoder();
  assert.deepEqual(decoder.decode(event({ type: 'message_stream_complete' })), {
    complete: true,
    terminal: 'message_stream_complete',
    eventOffset: 1
  });
});

test('event offset overflow fails instead of losing integer precision', () => {
  const decoder = createAndroidConversationEventDecoder({ eventOffset: Number.MAX_SAFE_INTEGER });
  assert.throws(() => decoder.decode(event({ type: 'future_event' })), { code: 'CHATGPT_ANDROID_EVENT_OFFSET_LIMIT' });
});

test('malformed JSON, primitive payloads and unknown event types advance offset but are ignored', () => {
  const decoder = createAndroidConversationEventDecoder();
  assert.deepEqual(decoder.decode(event('{')), { complete: false, ignored: true, eventOffset: 1 });
  assert.deepEqual(decoder.decode(event('null')), { complete: false, ignored: true, eventOffset: 2 });
  assert.deepEqual(decoder.decode(event({ type: 'future_event', value: 1 })), {
    complete: false,
    ignored: true,
    eventOffset: 3
  });
});

test('resume token requires a non-empty token and string conversation id', () => {
  const decoder = createAndroidConversationEventDecoder();
  assert.equal(decoder.decode(event({
    type: 'resume_conversation_token',
    token: '',
    conversation_id: 'c1'
  })).ignored, true);
  assert.equal(decoder.eventOffset, 1);
  const result = decoder.decode(event({
    type: 'resume_conversation_token',
    token: 'resume-1',
    conversation_id: 'c1'
  }));
  assert.deepEqual(result.resume, { conversationId: 'c1', token: 'resume-1' });
  assert.equal(decoder.resumeToken, 'resume-1');
  assert.equal(decoder.conversationId, 'c1');
});

test('stream handoff requires an object option and previously stored resume state', () => {
  const decoder = createAndroidConversationEventDecoder();
  assert.equal(decoder.decode(event({
    type: 'stream_handoff',
    options: ['not-an-object']
  })).ignored, true);
  assert.throws(() => decoder.decode(event({
    type: 'stream_handoff',
    options: [{}]
  })), {
    name: 'AndroidConversationEventError',
    code: 'CHATGPT_ANDROID_EVENT_MISSING_RESUME_STATE'
  });
});

test('stream handoff preserves the current offset and rejects a different conversation', () => {
  const decoder = createAndroidConversationEventDecoder();
  decoder.decode(event({ type: 'resume_conversation_token', token: 'r', conversation_id: 'c1' }));
  const result = decoder.decode(event({ type: 'stream_handoff', options: [{}] }));
  assert.deepEqual(result.continuation, { conversationId: 'c1', eventOffset: 2, token: 'r' });
  assert.throws(() => decoder.decode(event({
    type: 'stream_handoff',
    options: [{}],
    conversation_id: 'c2'
  })), {
    name: 'AndroidConversationEventError',
    code: 'CHATGPT_ANDROID_EVENT_CONVERSATION_MISMATCH'
  });
});

test('decoder bounds tracked message snapshots and validates the configured limit', () => {
  assert.throws(() => createAndroidConversationEventDecoder({ maxTrackedMessages: 0 }), { code: 'CHATGPT_ANDROID_EVENT_INVALID_OPTIONS' });
  const decoder = createAndroidConversationEventDecoder({ maxTrackedMessages: 1 });
  const make = (id, text) => event({ message: { id, author: { role: 'assistant' }, content: { parts: [text] } } });
  assert.equal(decoder.decode(make('m1', 'one')).delta, 'one');
  assert.equal(decoder.decode(make('m2', 'two')).delta, 'two');
  assert.equal(decoder.decode(make('m1', 'one!')).delta, 'one!');
});

test('assistant text is emitted incrementally by message id and conversation state is separate', () => {
  const decoder = createAndroidConversationEventDecoder();
  const first = decoder.decode(event({
    conversation_id: 'c1',
    message: {
      id: 'm1',
      author: { role: 'assistant' },
      content: { content_type: 'text', parts: ['Hello'] }
    }
  }));
  assert.equal(first.delta, 'Hello');
  assert.deepEqual(first.conversationState, { conversationId: 'c1', parentMessageId: 'm1' });

  const second = decoder.decode(event({
    conversation_id: 'c1',
    message: {
      id: 'm1',
      author: { role: 'assistant' },
      content: { content_type: 'text', parts: ['Hello', ' world'] }
    }
  }));
  assert.equal(second.delta, ' world');
  assert.equal(second.conversationState, undefined);
});

test('tool, thoughts, reasoning recap and routed messages stay out of visible text', () => {
  for (const [role, contentType, recipient] of [
    ['tool', 'text', 'all'],
    ['assistant', 'thoughts', 'all'],
    ['assistant', 'reasoning_recap', 'all'],
    ['assistant', 'text', 'python']
  ]) {
    const decoder = createAndroidConversationEventDecoder();
    const result = decoder.decode(event({
      message: {
        id: 'm',
        author: { role },
        recipient,
        content: { content_type: contentType, parts: ['private or routed content'] }
      }
    }));
    assert.equal(result.delta, undefined);
    assert.equal(result.reasoning.messageId, 'm');
  }
});

test('invalid roles and missing message ids are ignored while offsets still advance', () => {
  const decoder = createAndroidConversationEventDecoder();
  for (const message of [
    { id: 'm', author: { role: 'user' }, content: { parts: ['x'] } },
    { author: { role: 'assistant' }, content: { parts: ['x'] } },
    { id: '', author: { role: 'tool' }, content: { parts: ['x'] } }
  ]) {
    assert.equal(decoder.decode(event({ message })).ignored, true);
  }
  assert.equal(decoder.eventOffset, 3);
});

test('delta event decoder retains c, o and p while advancing event offsets', () => {
  const decoder = createAndroidConversationEventDecoder();
  assert.deepEqual(decoder.decode(event({
    type: 'delta', c: 'content', o: 'Append', p: '/parts/0', v: 'hello'
  })).delta, {
    channel: 'content', operation: 'Append', path: '/parts/0', value: 'hello'
  });
  assert.deepEqual(decoder.decode(event({ type: 'delta', v: ' world' })).delta, {
    channel: 'content', operation: 'Append', path: '/parts/0', value: ' world'
  });
  assert.equal(decoder.eventOffset, 2);
  assert.throws(() => decoder.decode(event({ type: 'delta', o: 'Move', v: 1 })), {
    code: 'CHATGPT_ANDROID_DELTA_UNKNOWN_OPERATION'
  });
  assert.equal(decoder.eventOffset, 3);
});

test('delta paths decode JSON-pointer escapes and reject malformed, oversized and unsafe paths', () => {
  assert.deepEqual(decodeDeltaPath('/a~1b/c~0d/0'), ['a/b', 'c~d', 0]);
  for (const path of ['relative', '/bad~2escape', '/__proto__/x', '/constructor', '/' + 'x/'.repeat(65)]) {
    assert.throws(() => decodeDeltaPath(path), AndroidConversationEventError);
  }
  assert.throws(() => decodeDeltaPath('x'.repeat(2049)), {
    code: 'CHATGPT_ANDROID_DELTA_INVALID_PATH'
  });
});

test('delta Add, Append, Patch, Remove, Replace and Truncate follow source operations', () => {
  let value = { text: 'a', list: [1, 3], nested: { keep: true } };
  value = applyAndroidConversationDelta(value, { c: 'content', o: 'Add', p: '/list/1', v: 2 }).value;
  assert.deepEqual(value.list, [1, 2, 3]);
  value = applyAndroidConversationDelta(value, { o: 'Append', p: '/text', v: 'b' }, {
    channel: 'content', operation: 'Add', path: '/list/1'
  }).value;
  assert.equal(value.text, 'ab');
  value = applyAndroidConversationDelta(value, {
    o: 'Patch',
    p: '/nested',
    v: [{ o: 'Replace', p: '/keep', v: false }, { o: 'Add', p: '/added', v: 1 }]
  }, { channel: 'content', operation: 'Append', path: '/text' }).value;
  assert.deepEqual(value.nested, { keep: false, added: 1 });
  value = applyAndroidConversationDelta(value, { o: 'Remove', p: '/list/0' }, {
    channel: 'content', operation: 'Patch', path: '/nested'
  }).value;
  assert.deepEqual(value.list, [2, 3]);
  value = applyAndroidConversationDelta(value, { o: 'Replace', p: '/text', v: 'abcdef' }, {
    channel: 'content', operation: 'Remove', path: '/list/0'
  }).value;
  value = applyAndroidConversationDelta(value, { o: 'Truncate', p: '/text', v: 3 }, {
    channel: 'content', operation: 'Replace', path: '/text'
  }).value;
  assert.equal(value.text, 'abc');
});

test('delta decoder retains channel, operation and path when omitted by later deltas', () => {
  let value = { text: 'a' };
  let result = applyAndroidConversationDelta(value, {
    c: 'content',
    o: 'Append',
    p: '/text',
    v: 'b'
  });
  result = applyAndroidConversationDelta(result.value, { v: 'c' }, result);
  assert.equal(result.channel, 'content');
  assert.equal(result.operation, 'Append');
  assert.equal(result.path, '/text');
  assert.equal(result.value.text, 'abc');
});

test('delta object append safely preserves an own __proto__ JSON key', () => {
  const source = JSON.parse('{"safe":1}');
  const extra = JSON.parse('{"__proto__":{"polluted":true},"other":2}');
  const result = applyAndroidConversationDelta(source, { c: 'content', o: 'Append', p: '', v: extra }).value;
  assert.equal(result.safe, 1);
  assert.equal(result.other, 2);
  assert.equal(Object.prototype.polluted, undefined);
  assert.equal(Object.prototype.hasOwnProperty.call(result, '__proto__'), true);
});

test('delta decoder rejects unknown operations, invalid truncation and malformed patch', () => {
  assert.throws(() => applyAndroidConversationDelta({}, {
    c: 'content', o: 'Move', p: '/x', v: 1
  }), { code: 'CHATGPT_ANDROID_DELTA_UNKNOWN_OPERATION' });
  assert.throws(() => applyAndroidConversationDelta({ x: 'text' }, {
    c: 'content', o: 'Truncate', p: '/x', v: -1
  }), { code: 'CHATGPT_ANDROID_DELTA_INVALID_VALUE' });
  assert.throws(() => applyAndroidConversationDelta({ x: 'text' }, {
    c: 'content', o: 'Patch', p: '/x', v: {}
  }), { code: 'CHATGPT_ANDROID_DELTA_INVALID_VALUE' });
});

test('resume request builder matches Android continuation body, path and header contract', () => {
  assert.deepEqual(buildAndroidConversationResumeRequest({
    baseUrl: 'https://chatgpt.com',
    path: '/backend-api/f/conversation/',
    body: { model: 'model-a', prompt: 'not replayed' },
    headers: { Authorization: 'Bearer opaque', 'x-existing': 'kept' }
  }, {
    conversationId: 'conversation-1',
    eventOffset: 17,
    token: 'conduit-token'
  }), {
    baseUrl: 'https://chatgpt.com',
    path: '/backend-api/f/conversation/resume',
    body: {
      conversation_id: 'conversation-1',
      model: 'model-a',
      offset: 17,
      stream: false
    },
    headers: {
      Authorization: 'Bearer opaque',
      'x-existing': 'kept',
      'x-conduit-token': 'conduit-token'
    }
  });
});

test('resume request builder omits a non-string model and rejects invalid continuation', () => {
  const request = {
    baseUrl: 'https://chatgpt.com',
    path: '/conversation',
    body: { model: null },
    headers: {}
  };
  assert.deepEqual(buildAndroidConversationResumeRequest(request, {
    conversationId: 'c',
    eventOffset: 0,
    token: 't'
  }).body, { conversation_id: 'c', offset: 0, stream: false });
  assert.throws(() => buildAndroidConversationResumeRequest(request, {
    conversationId: 'c', eventOffset: -1, token: 't'
  }), { code: 'CHATGPT_ANDROID_RESUME_INVALID_CONTINUATION' });
});

test('direct stream handoff count is capped at three', () => {
  assert.equal(nextAndroidConversationHandoffCount(0), 1);
  assert.equal(nextAndroidConversationHandoffCount(2), 3);
  assert.throws(() => nextAndroidConversationHandoffCount(3), { code: 'CHATGPT_ANDROID_RESUME_HANDOFF_LIMIT' });
  assert.throws(() => nextAndroidConversationHandoffCount(-1), { code: 'CHATGPT_ANDROID_RESUME_INVALID_COUNT' });
});

test('only the exact source transport-close message after received text is completion', () => {
  assert.equal(isAndroidConversationCloseAfterText(
    new Error('The SSE connection closed after text has already been received'), true
  ), true);
  assert.equal(isAndroidConversationCloseAfterText(
    new Error('The SSE connection closed after text has already been received'), false
  ), false);
  assert.equal(isAndroidConversationCloseAfterText(new Error('other'), true), false);
});

test('stream adapter uses generic SSE framing and stops at the first terminal event', async () => {
  const source = bytes(
    'data: {"message":{"id":"m","author":{"role":"assistant"},"content":{"parts":["hi"]}}}\n\n',
    'data: [DONE]\n\n',
    'data: {"type":"message_stream_complete"}\n\n'
  );
  const updates = [];
  for await (const update of decodeAndroidConversationStream(source)) updates.push(update);
  assert.equal(updates.length, 2);
  assert.equal(updates[0].delta, 'hi');
  assert.equal(updates[1].terminal, 'done');
});

test('stream adapter propagates cancellation from the generic SSE parser', async () => {
  const controller = new AbortController();
  async function* stalled() {
    yield Buffer.from('data: {"type":"noop"}\n\n');
    await new Promise(() => {});
  }
  const consume = (async () => {
    for await (const update of decodeAndroidConversationStream(stalled(), { signal: controller.signal })) {
      if (update.eventOffset === 1) controller.abort();
    }
  })();
  await assert.rejects(consume, { code: 'CHATJS_SSE_ABORTED' });
});

test('stream consumer dispatches text and terminal completion through the response processor', async () => {
  const calls = [];
  const processor = new AndroidConversationResponseProcessor({
    onPreparedContent: (content, streaming) => calls.push(['content', content, streaming]),
    onComplete: () => calls.push(['complete'])
  });
  const result = await consumeAndroidConversationStream(bytes(
    'data: {"message":{"id":"m","author":{"role":"assistant"},"content":{"parts":["hello"]}}}\\n\\n',
    'data: [DONE]\\n\\n'
  ), processor);
  assert.deepEqual(result, { status: 'complete', eventOffset: 1 });
  assert.deepEqual(calls, [['content', 'hello', false], ['complete']]);
});

test('stream consumer flushes before reporting non-cancellation failure', async () => {
  const calls = [];
  const processor = new AndroidConversationResponseProcessor({
    onPreparedContent: (content, streaming) => calls.push(['content', content, streaming]),
    onError: (error, code) => calls.push(['error', code])
  });
  async function* broken() {
    yield Buffer.from('data: {"message":{"id":"m","author":{"role":"assistant"},"content":{"parts":["part"]}}}\\n\\n');
    throw new Error('transport failed');
  }
  const result = await consumeAndroidConversationStream(broken(), processor);
  assert.equal(result.status, 'failed');
  assert.deepEqual(calls[0], ['content', 'part', false]);
  assert.deepEqual(calls[1], ['error', 'CHATJS_SSE_STREAM_FAILED']);
});

test('stream consumer treats the exact transport close after text as completion', async () => {
  const calls = [];
  const processor = new AndroidConversationResponseProcessor({
    onPreparedContent: (content, streaming) => calls.push(['content', content, streaming]),
    onComplete: () => calls.push(['complete']),
    onError: () => calls.push(['error'])
  });
  async function* closedAfterText() {
    yield Buffer.from('data: {"message":{"id":"m","author":{"role":"assistant"},"content":{"parts":["part"]}}}\\n\\n');
    throw new Error('The SSE connection closed after text has already been received');
  }
  const result = await consumeAndroidConversationStream(closedAfterText(), processor);
  assert.deepEqual(result, {
    status: 'complete',
    eventOffset: 1,
    reason: 'transport_closed_after_text'
  });
  assert.deepEqual(calls, [['content', 'part', false], ['complete']]);
});

test('stream consumer cancellation is silent and stops the response processor', async () => {
  const controller = new AbortController();
  const calls = [];
  const processor = new AndroidConversationResponseProcessor({
    onPreparedContent: (...args) => calls.push(['content', ...args]),
    onReasoning: () => controller.abort(),
    onComplete: () => calls.push(['complete']),
    onError: () => calls.push(['error'])
  });
  async function* stalled() {
    yield Buffer.from('data: {"message":{"id":"m","author":{"role":"tool"},"content":{"parts":["reasoning"]}}}\\n\\n');
    await new Promise((resolve) => controller.signal.addEventListener('abort', resolve, { once: true }));
  }
  const pending = consumeAndroidConversationStream(stalled(), processor, { signal: controller.signal });
  setImmediate(() => controller.abort());
  assert.deepEqual(await pending, { status: 'cancelled', eventOffset: 1 });
  assert.deepEqual(calls, []);
});

test('response processor enforces a configurable UTF-8 content buffer limit', () => {
  const processor = new AndroidConversationResponseProcessor({}, { maxContentBytes: 4 });
  processor.append('🐈');
  assert.throws(() => processor.append('x'), { code: 'CHATGPT_ANDROID_EVENT_BUFFER_LIMIT' });
  processor.cancel();
  assert.throws(() => new AndroidConversationResponseProcessor({}, { maxContentBytes: 0 }), { code: 'CHATGPT_ANDROID_EVENT_INVALID_OPTIONS' });
});

test('response processor batches appends on the source-observed 16 ms render cadence', async () => {
  const calls = [];
  const processor = new AndroidConversationResponseProcessor({
    onPreparedContent: (content, streaming) => calls.push([content, streaming])
  });
  processor.append('a');
  processor.append('b');
  assert.equal(calls.length, 0);
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.deepEqual(calls, [['ab', true]]);
  processor.cancel();
});

test('response processor flushes final content before completion and ignores later updates', () => {
  const calls = [];
  const processor = new AndroidConversationResponseProcessor({
    onPreparedContent: (content, streaming) => calls.push(['content', content, streaming]),
    onComplete: () => calls.push(['complete'])
  });
  processor.append('hello');
  assert.equal(processor.hasReceivedText(), true);
  processor.complete();
  processor.append('ignored');
  assert.deepEqual(calls, [
    ['content', 'hello', false],
    ['complete']
  ]);
});

test('response processor flushes pending content before failure and reports the error', () => {
  const calls = [];
  const processor = new AndroidConversationResponseProcessor({
    onPreparedContent: (content, streaming) => calls.push(['content', content, streaming]),
    onError: (error, code) => calls.push(['error', error, code])
  });
  processor.append('partial');
  const failure = new Error('stream failed');
  processor.fail(failure, 'NETWORK');
  assert.equal(calls[0][0], 'content');
  assert.deepEqual(calls[0].slice(1), ['partial', false]);
  assert.deepEqual(calls[1], ['error', failure, 'NETWORK']);
});

test('response processor cancellation is silent and terminal', () => {
  const calls = [];
  const processor = new AndroidConversationResponseProcessor({
    onPreparedContent: (...args) => calls.push(['content', ...args]),
    onComplete: () => calls.push(['complete']),
    onError: () => calls.push(['error'])
  });
  processor.append('discard on cancel');
  processor.cancel();
  processor.complete();
  processor.fail(new Error('late'));
  assert.deepEqual(calls, []);
});
