'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const http = require('node:http');
const https = require('node:https');
const { EventEmitter } = require('node:events');
const {
  AndroidHttpTransportError,
  createAndroidHttpTransport,
  performAndroidHttpRequest
} = require('../src/chatgpt/android-http-transport.cjs');

async function listen(server) {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return 'http' + (server instanceof https.Server ? 's' : '') +
    '://127.0.0.1:' + server.address().port;
}

async function close(server) {
  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
}

async function withServer(handler, run) {
  const server = http.createServer(handler);
  const base = await listen(server);
  try { await run(base); } finally { await close(server); }
}

function request(url, method = 'GET', extra = {}) {
  return { url, method, ...extra };
}

test('supports HTTPS with the built-in HTTPS transport', async (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'chatjs-http-tls-'));
  const keyPath = path.join(directory, 'key.pem');
  const certPath = path.join(directory, 'cert.pem');
  try {
    try {
      execFileSync('openssl', [
        'req', '-x509', '-newkey', 'rsa:2048', '-nodes',
        '-keyout', keyPath, '-out', certPath, '-days', '1',
        '-subj', '/CN=localhost'
      ], { stdio: 'ignore' });
    } catch {
      t.skip('OpenSSL is unavailable for generating an ephemeral local test certificate.');
      return;
    }
    const server = https.createServer({
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certPath)
    }, (req, res) => res.end('secure'));
    const base = await listen(server);
    try {
      const transport = createAndroidHttpTransport({
        requestFactory: (url, options) => https.request(url, {
          ...options,
          rejectUnauthorized: false
        })
      });
      assert.equal((await transport.perform(request(base))).body.toString(), 'secure');
    } finally {
      await close(server);
    }
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('supports the five source-observed methods and preserves binary request and response bytes', async () => {
  for (const method of ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']) {
    await withServer((req, res) => {
      const chunks = [];
      req.on('data', (chunk) => chunks.push(chunk));
      req.on('end', () => {
        assert.equal(req.headers['x-probe'], 'header-value');
        res.writeHead(201, { 'content-type': 'application/octet-stream' });
        res.end(Buffer.concat([Buffer.from(method + ':'), ...chunks, Buffer.from([0, 255])]));
      });
    }, async (base) => {
      const body = Buffer.from([0, 1, 127, 128, 255]);
      const result = await performAndroidHttpRequest(request(base, method, {
        headers: { 'x-probe': 'header-value' },
        body
      }));
      assert.equal(result.statusCode, 201);
      assert.deepEqual(result.body, Buffer.concat([Buffer.from(method + ':'), body, Buffer.from([0, 255])]));
    });
  }
});

test('buffers empty and UTF-8 response bodies without text conversion', async () => {
  await withServer((req, res) => {
    if (req.url === '/empty') res.end();
    else res.end('héllo 🌍');
  }, async (base) => {
    assert.deepEqual((await performAndroidHttpRequest(request(base + '/empty'))).body, Buffer.alloc(0));
    assert.deepEqual((await performAndroidHttpRequest(request(base + '/utf8'))).body, Buffer.from('héllo 🌍'));
  });
});

test('returns 3xx, 4xx and 5xx statuses as normal responses and does not follow redirects', async () => {
  let destinationHits = 0;
  await withServer((req, res) => {
    if (req.url === '/destination') destinationHits += 1;
    if (req.url === '/redirect') {
      res.writeHead(302, { location: '/destination' });
      res.end('redirect-body');
    } else {
      const status = Number(req.url.slice(1));
      res.writeHead(status);
      res.end('status-' + status);
    }
  }, async (base) => {
    const redirect = await performAndroidHttpRequest(request(base + '/redirect'));
    assert.equal(redirect.statusCode, 302);
    assert.equal(redirect.headers.location, '/destination');
    assert.equal(redirect.body.toString(), 'redirect-body');
    for (const status of [404, 429, 500, 503]) {
      const result = await performAndroidHttpRequest(request(base + '/' + status));
      assert.equal(result.statusCode, status);
      assert.equal(result.body.toString(), 'status-' + status);
    }
    assert.equal(destinationHits, 0);
  });
});

test('reduces duplicate response headers to the first raw value, case-insensitively', async () => {
  await withServer((req, res) => {
    res.writeHead(200, [
      'X-Repeat', 'first',
      'x-repeat', 'second',
      'Set-Cookie', 'a=1',
      'Set-Cookie', 'b=2'
    ]);
    res.end();
  }, async (base) => {
    const result = await performAndroidHttpRequest(request(base));
    assert.equal(result.headers['X-Repeat'], 'first');
    assert.equal(result.headers['Set-Cookie'], 'a=1');
    assert.equal(Object.keys(result.headers).filter((name) => name.toLowerCase() === 'x-repeat').length, 1);
    assert.equal(Object.keys(result.headers).filter((name) => name.toLowerCase() === 'set-cookie').length, 1);
  });
});

test('validates methods, URL protocols, credentials, headers and byte-array bodies', async () => {
  const invalid = [
    request('ftp://127.0.0.1/file'),
    request('http://user:pass@127.0.0.1/'),
    request('http://127.0.0.1/', 'HEAD'),
    request('http://127.0.0.1/', 'GET', { headers: { ok: 1 } }),
    request('http://127.0.0.1/', 'GET', { headers: { 'bad\nname': 'x' } }),
    request('http://127.0.0.1/', 'POST', { body: 'not bytes' }),
    null
  ];
  for (const value of invalid) {
    await assert.rejects(performAndroidHttpRequest(value), (error) =>
      error instanceof AndroidHttpTransportError && error.code.startsWith('ANDROID_HTTP_'));
  }
});

test('rejects an already-aborted signal without creating a request', async () => {
  const controller = new AbortController();
  controller.abort();
  const transport = createAndroidHttpTransport({
    requestFactory() { throw new Error('must not be called'); }
  });
  await assert.rejects(transport.perform(request('http://127.0.0.1/'), {
    signal: controller.signal
  }), { code: 'ANDROID_HTTP_ABORTED' });
});

test('removes AbortSignal listeners after normal completion', async () => {
  const listeners = new Set();
  const signal = {
    aborted: false,
    addEventListener(name, listener) { if (name === 'abort') listeners.add(listener); },
    removeEventListener(name, listener) { if (name === 'abort') listeners.delete(listener); }
  };
  await withServer((req, res) => res.end('ok'), async (base) => {
    await performAndroidHttpRequest(request(base), { signal });
    assert.equal(listeners.size, 0);
  });
});

test('aborts while waiting for response data', async () => {
  let release;
  const responseStarted = new Promise((resolve) => { release = resolve; });
  await withServer((req, res) => {
    res.write('first');
    release();
  }, async (base) => {
    const controller = new AbortController();
    const pending = performAndroidHttpRequest(request(base), { signal: controller.signal });
    await responseStarted;
    controller.abort();
    await assert.rejects(pending, { code: 'ANDROID_HTTP_ABORTED' });
  });
});

test('aborts an in-flight upload and destroys the request', async () => {
  let received;
  const uploadStarted = new Promise((resolve) => { received = resolve; });
  await withServer((req, res) => {
    req.once('data', () => received());
    req.on('error', () => {});
  }, async (base) => {
    const controller = new AbortController();
    const body = Buffer.alloc(4 * 1024 * 1024, 7);
    const pending = performAndroidHttpRequest(request(base, 'POST', { body }), {
      signal: controller.signal
    });
    await uploadStarted;
    controller.abort();
    await assert.rejects(pending, { code: 'ANDROID_HTTP_ABORTED' });
  });
});

test('maps a refused connection to a sanitized transport error', async () => {
  const server = http.createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise((resolve) => server.close(resolve));
  await assert.rejects(
    performAndroidHttpRequest(request('http://127.0.0.1:' + port + '/secret-token')),
    (error) => error.code === 'ANDROID_HTTP_TRANSPORT_ERROR' &&
      !error.message.includes('secret-token') && !error.cause
  );
});

test('applies a read/inactivity timeout while waiting for response data', async () => {
  await withServer((req, res) => res.write('waiting'), async (base) => {
    const transport = createAndroidHttpTransport({ connectTimeoutMs: 1000, readTimeoutMs: 35 });
    await assert.rejects(transport.perform(request(base)), { code: 'ANDROID_HTTP_READ_TIMEOUT' });
  });
});

test('applies a connection timeout when a socket never connects', async () => {
  const fake = new EventEmitter();
  fake.destroy = () => { fake.destroyed = true; };
  fake.end = () => {};
  const transport = createAndroidHttpTransport({
    connectTimeoutMs: 20,
    readTimeoutMs: 100,
    requestFactory() {
      queueMicrotask(() => fake.emit('socket', { connecting: true, once() {} }));
      return fake;
    }
  });
  await assert.rejects(transport.perform(request('http://127.0.0.1/')), {
    code: 'ANDROID_HTTP_CONNECT_TIMEOUT'
  });
  assert.equal(fake.destroyed, true);
});

test('supports a keep-alive agent and permits clean server shutdown', async () => {
  const agent = new http.Agent({ keepAlive: true });
  try {
    await withServer((req, res) => res.end('ok'), async (base) => {
      const transport = createAndroidHttpTransport({
        requestFactory: (url, options) => http.request(url, { ...options, agent })
      });
      assert.equal((await transport.perform(request(base))).body.toString(), 'ok');
      assert.equal((await transport.perform(request(base))).body.toString(), 'ok');
    });
  } finally {
    agent.destroy();
  }
});

test('validates timeout injection and supports explicitly disabled timeouts', async () => {
  assert.throws(() => createAndroidHttpTransport({ connectTimeoutMs: -1 }), /non-negative/);
  assert.throws(() => createAndroidHttpTransport({ readTimeoutMs: 1.5 }), /non-negative/);
  await withServer((req, res) => res.end('zero'), async (base) => {
    const transport = createAndroidHttpTransport({ connectTimeoutMs: 0, readTimeoutMs: 0 });
    assert.equal((await transport.perform(request(base))).body.toString(), 'zero');
  });
});
