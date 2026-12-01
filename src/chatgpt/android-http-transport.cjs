'use strict';

const http = require('node:http');
const https = require('node:https');

const DEFAULT_TIMEOUT_MS = 30_000;
const SUPPORTED_METHODS = new Set(['GET', 'POST', 'PUT', 'DELETE', 'PATCH']);

class AndroidHttpTransportError extends Error {
  constructor(code) {
    const messages = {
      ANDROID_HTTP_INVALID_REQUEST: 'The Android HTTP request is invalid.',
      ANDROID_HTTP_UNSUPPORTED_PROTOCOL: 'Only HTTP and HTTPS URLs are supported.',
      ANDROID_HTTP_CONNECT_TIMEOUT: 'The HTTP connection timed out.',
      ANDROID_HTTP_READ_TIMEOUT: 'The HTTP response timed out.',
      ANDROID_HTTP_ABORTED: 'The HTTP request was aborted.',
      ANDROID_HTTP_TRANSPORT_ERROR: 'The HTTP transport request failed.'
    };
    super(messages[code] || messages.ANDROID_HTTP_TRANSPORT_ERROR);
    this.name = 'AndroidHttpTransportError';
    this.code = code || 'ANDROID_HTTP_TRANSPORT_ERROR';
    Error.captureStackTrace?.(this, AndroidHttpTransportError);
  }
}

function fail(code) {
  return new AndroidHttpTransportError(code);
}

function isPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function validateTimeout(value, name) {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new TypeError(name + ' must be a non-negative safe integer.');
  }
}

function validateRequest(request) {
  if (!isPlainObject(request) || typeof request.url !== 'string' ||
      typeof request.method !== 'string' || !SUPPORTED_METHODS.has(request.method)) {
    throw fail('ANDROID_HTTP_INVALID_REQUEST');
  }

  let url;
  try {
    url = new URL(request.url);
  } catch {
    throw fail('ANDROID_HTTP_INVALID_REQUEST');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw fail('ANDROID_HTTP_UNSUPPORTED_PROTOCOL');
  }
  if (url.username || url.password) throw fail('ANDROID_HTTP_INVALID_REQUEST');

  const inputHeaders = request.headers === undefined ? {} : request.headers;
  if (!isPlainObject(inputHeaders)) throw fail('ANDROID_HTTP_INVALID_REQUEST');

  const headers = Object.create(null);
  for (const [name, value] of Object.entries(inputHeaders)) {
    if (typeof value !== 'string') throw fail('ANDROID_HTTP_INVALID_REQUEST');
    try {
      http.validateHeaderName(name);
      http.validateHeaderValue(name, value);
    } catch {
      throw fail('ANDROID_HTTP_INVALID_REQUEST');
    }
    headers[name] = value;
  }

  let body;
  if (request.body !== undefined && request.body !== null) {
    if (!ArrayBuffer.isView(request.body) ||
        Object.prototype.toString.call(request.body) !== '[object Uint8Array]') {
      throw fail('ANDROID_HTTP_INVALID_REQUEST');
    }
    body = Buffer.from(request.body.buffer, request.body.byteOffset, request.body.byteLength);
  }

  if (body && !Object.keys(headers).some((key) => key.toLowerCase() === 'content-length') &&
      !Object.keys(headers).some((key) => key.toLowerCase() === 'transfer-encoding')) {
    headers['Content-Length'] = String(body.byteLength);
  }

  return { url, method: request.method, headers, body };
}

function firstValueResponseHeaders(rawHeaders) {
  const headers = Object.create(null);
  const seen = new Set();

  for (let index = 0; index + 1 < rawHeaders.length; index += 2) {
    const name = rawHeaders[index];
    const normalized = name.toLowerCase();
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    headers[name] = rawHeaders[index + 1];
  }
  return headers;
}

function createAndroidHttpTransport({
  connectTimeoutMs = DEFAULT_TIMEOUT_MS,
  readTimeoutMs = DEFAULT_TIMEOUT_MS,
  requestFactory
} = {}) {
  validateTimeout(connectTimeoutMs, 'connectTimeoutMs');
  validateTimeout(readTimeoutMs, 'readTimeoutMs');

  const makeRequest = requestFactory || ((url, options) =>
    (url.protocol === 'https:' ? https : http).request(url, options));

  return Object.freeze({
    async perform(request, { signal } = {}) {
      const normalized = validateRequest(request);
      if (signal !== undefined && (!signal || typeof signal.addEventListener !== 'function' ||
          typeof signal.removeEventListener !== 'function')) {
        throw fail('ANDROID_HTTP_INVALID_REQUEST');
      }
      if (signal?.aborted) throw fail('ANDROID_HTTP_ABORTED');

      return new Promise((resolve, reject) => {
        let req;
        let response;
        let settled = false;
        let connected = false;
        let requestFinished = false;
        let connectTimer;
        let readTimer;

        const clearTimers = () => {
          if (connectTimer) clearTimeout(connectTimer);
          if (readTimer) clearTimeout(readTimer);
          connectTimer = undefined;
          readTimer = undefined;
        };
        const cleanup = () => {
          clearTimers();
          signal?.removeEventListener('abort', onAbort);
        };
        const finishFailure = (code, destroy = true) => {
          if (settled) return;
          settled = true;
          cleanup();
          if (destroy) {
            response?.destroy();
            req?.destroy();
          }
          reject(fail(code));
        };
        const resetReadTimer = () => {
          if (settled || readTimeoutMs === 0) return;
          if (readTimer) clearTimeout(readTimer);
          readTimer = setTimeout(
            () => finishFailure('ANDROID_HTTP_READ_TIMEOUT'),
            readTimeoutMs
          );
          readTimer.unref?.();
        };
        const onAbort = () => finishFailure('ANDROID_HTTP_ABORTED');

        signal?.addEventListener('abort', onAbort, { once: true });

        try {
          req = makeRequest(normalized.url, {
            method: normalized.method,
            headers: normalized.headers
          });
        } catch {
          finishFailure('ANDROID_HTTP_TRANSPORT_ERROR', false);
          return;
        }

        if (connectTimeoutMs > 0) {
          connectTimer = setTimeout(() => finishFailure(
            connected ? 'ANDROID_HTTP_READ_TIMEOUT' : 'ANDROID_HTTP_CONNECT_TIMEOUT'
          ), connectTimeoutMs);
          connectTimer.unref?.();
        }

        req.once('socket', (socket) => {
          const markConnected = () => {
            if (connected || settled) return;
            connected = true;
            if (connectTimer) clearTimeout(connectTimer);
            connectTimer = undefined;
            if (requestFinished) resetReadTimer();
          };
          if (socket.connecting) {
            socket.once(normalized.url.protocol === 'https:' ? 'secureConnect' : 'connect', markConnected);
          } else {
            markConnected();
          }
        });

        req.once('finish', () => {
          requestFinished = true;
          if (connected) resetReadTimer();
        });

        req.once('response', (incoming) => {
          response = incoming;
          if (!connected) {
            connected = true;
            if (connectTimer) clearTimeout(connectTimer);
            connectTimer = undefined;
          }
          resetReadTimer();

          const chunks = [];
          incoming.on('data', (chunk) => {
            resetReadTimer();
            chunks.push(Buffer.from(chunk));
          });
          incoming.once('aborted', () => finishFailure('ANDROID_HTTP_TRANSPORT_ERROR'));
          incoming.once('error', () => finishFailure('ANDROID_HTTP_TRANSPORT_ERROR'));
          incoming.once('end', () => {
            if (settled) return;
            settled = true;
            cleanup();
            resolve({
              statusCode: incoming.statusCode || 0,
              headers: firstValueResponseHeaders(incoming.rawHeaders || []),
              body: Buffer.concat(chunks)
            });
          });
        });

        req.once('error', () => finishFailure('ANDROID_HTTP_TRANSPORT_ERROR'));
        req.once('abort', () => finishFailure('ANDROID_HTTP_TRANSPORT_ERROR'));

        try {
          if (normalized.body === undefined) req.end();
          else req.end(normalized.body);
        } catch {
          finishFailure('ANDROID_HTTP_TRANSPORT_ERROR');
        }
      });
    }
  });
}

const defaultTransport = createAndroidHttpTransport();

module.exports = Object.freeze({
  AndroidHttpTransportError,
  createAndroidHttpTransport,
  performAndroidHttpRequest: defaultTransport.perform
});
