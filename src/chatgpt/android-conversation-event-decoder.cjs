'use strict';

const { parseServerSentEvents } = require('../sse.cjs');

const DELTA_OPERATIONS = new Set(['Add', 'Append', 'Patch', 'Remove', 'Replace', 'Truncate']);
const MAX_DELTA_PATH_LENGTH = 2048;
const MAX_DELTA_PATH_SEGMENTS = 64;

class AndroidConversationEventError extends Error {
  constructor(message, code = 'CHATGPT_ANDROID_EVENT_INVALID') {
    super(message);
    this.name = 'AndroidConversationEventError';
    this.code = code;
  }
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function cloneJsonValue(value) {
  if (Array.isArray(value)) return value.map(cloneJsonValue);
  if (isObject(value)) {
    const result = {};
    for (const [key, item] of Object.entries(value)) {
      Object.defineProperty(result, key, {
        value: cloneJsonValue(item), enumerable: true, writable: true, configurable: true
      });
    }
    return result;
  }
  return value;
}

function decodeDeltaPath(path) {
  if (typeof path !== 'string' || path.length > MAX_DELTA_PATH_LENGTH) {
    throw new AndroidConversationEventError('Conversation delta path must be a string of at most 2048 characters.', 'CHATGPT_ANDROID_DELTA_INVALID_PATH');
  }
  if (path === '') return [];
  if (!path.startsWith('/')) {
    throw new AndroidConversationEventError('Conversation delta paths must be slash-delimited.', 'CHATGPT_ANDROID_DELTA_INVALID_PATH');
  }
  const segments = path.slice(1).split('/');
  if (segments.length > MAX_DELTA_PATH_SEGMENTS) {
    throw new AndroidConversationEventError('Conversation delta path exceeds 64 segments.', 'CHATGPT_ANDROID_DELTA_INVALID_PATH');
  }
  return segments.map((segment) => {
    if (/~(?![01])/.test(segment)) {
      throw new AndroidConversationEventError('Conversation delta path contains an invalid escape.', 'CHATGPT_ANDROID_DELTA_INVALID_PATH');
    }
    const decoded = segment.replace(/~1/g, '/').replace(/~0/g, '~');
    if (decoded === '__proto__' || decoded === 'constructor' || decoded === 'prototype') {
      throw new AndroidConversationEventError('Conversation delta path contains an unsafe segment.', 'CHATGPT_ANDROID_DELTA_UNSAFE_PATH');
    }
    return /^(0|[1-9][0-9]*)$/.test(decoded) ? Number(decoded) : decoded;
  });
}

function getParent(root, segments, create) {
  if (segments.length === 0) return { parent: null, key: null };
  let current = root;
  for (let index = 0; index < segments.length - 1; index += 1) {
    const key = segments[index];
    if (Array.isArray(current)) {
      if (!Number.isSafeInteger(key) || key < 0 || key >= current.length) {
        throw new AndroidConversationEventError('Conversation delta array path is out of range.', 'CHATGPT_ANDROID_DELTA_INVALID_PATH');
      }
    } else if (!isObject(current)) {
      throw new AndroidConversationEventError('Conversation delta path traverses a non-container value.', 'CHATGPT_ANDROID_DELTA_INVALID_PATH');
    }
    if (current[key] === undefined && create) current[key] = typeof segments[index + 1] === 'number' ? [] : {};
    if (current[key] === undefined) {
      throw new AndroidConversationEventError('Conversation delta path does not exist.', 'CHATGPT_ANDROID_DELTA_INVALID_PATH');
    }
    current = current[key];
  }
  return { parent: current, key: segments[segments.length - 1] };
}

function writeAt(root, segments, operation, value) {
  if (segments.length === 0) {
    if (operation === 'Remove') return undefined;
    if (operation === 'Append') {
      if (typeof root === 'string' && typeof value === 'string') return root + value;
      if (Array.isArray(root) && Array.isArray(value)) return root.concat(value);
      if (isObject(root) && isObject(value)) {
        const merged = cloneJsonValue(root);
        for (const [key, item] of Object.entries(value)) {
          Object.defineProperty(merged, key, {
            value: cloneJsonValue(item), enumerable: true, writable: true, configurable: true
          });
        }
        return merged;
      }
      throw new AndroidConversationEventError('Append requires matching string, array, or object values.', 'CHATGPT_ANDROID_DELTA_INVALID_VALUE');
    }
    if (operation === 'Truncate') {
      if (!Number.isSafeInteger(value) || value < 0 || (typeof root !== 'string' && !Array.isArray(root))) {
        throw new AndroidConversationEventError('Truncate requires a non-negative integer and a string or array target.', 'CHATGPT_ANDROID_DELTA_INVALID_VALUE');
      }
      return root.slice(0, value);
    }
    if (operation === 'Patch') return applyPatch(root, value);
    return cloneJsonValue(value);
  }

  const { parent, key } = getParent(root, segments, operation === 'Add' || operation === 'Replace');
  if (Array.isArray(parent)) {
    if (!Number.isSafeInteger(key) || key < 0 || key > parent.length) {
      throw new AndroidConversationEventError('Conversation delta array index is invalid.', 'CHATGPT_ANDROID_DELTA_INVALID_PATH');
    }
    if (operation === 'Add') parent.splice(key, 0, cloneJsonValue(value));
    else if (operation === 'Remove') {
      if (key >= parent.length) throw new AndroidConversationEventError('Conversation delta array index is out of range.', 'CHATGPT_ANDROID_DELTA_INVALID_PATH');
      parent.splice(key, 1);
    } else if (operation === 'Replace') {
      if (key >= parent.length) throw new AndroidConversationEventError('Conversation delta array index is out of range.', 'CHATGPT_ANDROID_DELTA_INVALID_PATH');
      parent[key] = cloneJsonValue(value);
    } else if (operation === 'Append') {
      parent[key] = writeAt(parent[key], [], 'Append', value);
    } else if (operation === 'Truncate') {
      parent[key] = writeAt(parent[key], [], 'Truncate', value);
    } else if (operation === 'Patch') {
      parent[key] = applyPatch(parent[key], value);
    }
    return root;
  }

  if (!isObject(parent)) {
    throw new AndroidConversationEventError('Conversation delta target is not an object or array.', 'CHATGPT_ANDROID_DELTA_INVALID_PATH');
  }
  if (operation === 'Add' || operation === 'Replace') parent[key] = cloneJsonValue(value);
  else if (operation === 'Remove') delete parent[key];
  else if (operation === 'Append' || operation === 'Truncate') parent[key] = writeAt(parent[key], [], operation, value);
  else if (operation === 'Patch') parent[key] = applyPatch(parent[key], value);
  return root;
}

function applyPatch(target, operations) {
  if (!Array.isArray(operations)) {
    throw new AndroidConversationEventError('Patch requires an array of nested delta operations.', 'CHATGPT_ANDROID_DELTA_INVALID_VALUE');
  }
  let result = cloneJsonValue(target);
  const context = { channel: undefined, operation: undefined, path: undefined };
  for (const operation of operations) {
    const applied = applyAndroidConversationDelta(result, operation, context);
    result = applied.value;
  }
  return result;
}

function applyAndroidConversationDelta(target, delta, context = {}) {
  if (!isObject(delta)) {
    throw new AndroidConversationEventError('Conversation delta must be an object.', 'CHATGPT_ANDROID_DELTA_INVALID_VALUE');
  }
  const nextContext = {
    channel: delta.c === undefined ? context.channel : delta.c,
    operation: delta.o === undefined ? context.operation : delta.o,
    path: delta.p === undefined ? context.path : delta.p
  };
  if (nextContext.channel !== undefined && typeof nextContext.channel !== 'string') {
    throw new AndroidConversationEventError('Conversation delta channel must be a string.', 'CHATGPT_ANDROID_DELTA_INVALID_VALUE');
  }
  if (!DELTA_OPERATIONS.has(nextContext.operation)) {
    throw new AndroidConversationEventError('Unknown conversation delta operation.', 'CHATGPT_ANDROID_DELTA_UNKNOWN_OPERATION');
  }
  const segments = decodeDeltaPath(nextContext.path);
  if (delta.v === undefined && nextContext.operation !== 'Remove') {
    throw new AndroidConversationEventError('Conversation delta value is required for this operation.', 'CHATGPT_ANDROID_DELTA_INVALID_VALUE');
  }
  const value = delta.v === undefined ? undefined : cloneJsonValue(delta.v);
  const result = writeAt(target, segments, nextContext.operation, value);
  return Object.freeze({
    channel: nextContext.channel,
    operation: nextContext.operation,
    path: nextContext.path,
    value: result
  });
}

function createAndroidConversationEventDecoder(options = {}) {
  if (!isObject(options)) {
    throw new AndroidConversationEventError('Conversation decoder options must be an object.', 'CHATGPT_ANDROID_EVENT_INVALID_OPTIONS');
  }
  let eventOffset = options.eventOffset === undefined ? 0 : options.eventOffset;
  if (!Number.isSafeInteger(eventOffset) || eventOffset < 0) {
    throw new AndroidConversationEventError('eventOffset must be a non-negative safe integer.', 'CHATGPT_ANDROID_EVENT_INVALID_OPTIONS');
  }
  let conversationId = options.conversationId;
  if (conversationId !== undefined && typeof conversationId !== 'string') {
    throw new AndroidConversationEventError('conversationId must be a string.', 'CHATGPT_ANDROID_EVENT_INVALID_OPTIONS');
  }
  let resumeToken;
  const maxTrackedMessages = options.maxTrackedMessages === undefined ? 128 : options.maxTrackedMessages;
  if (!Number.isSafeInteger(maxTrackedMessages) || maxTrackedMessages < 1) {
    throw new AndroidConversationEventError('maxTrackedMessages must be a positive safe integer.', 'CHATGPT_ANDROID_EVENT_INVALID_OPTIONS');
  }
  const messageContent = new Map();
  const deltaContext = {};

  function decode(event) {
    if (!isObject(event) || typeof event.data !== 'string') {
      throw new AndroidConversationEventError('A framed Server-Sent Event is required.', 'CHATGPT_ANDROID_EVENT_INVALID_INPUT');
    }
    if (event.data === '[DONE]') {
      return Object.freeze({ complete: true, terminal: 'done', eventOffset });
    }

    if (eventOffset === Number.MAX_SAFE_INTEGER) {
      throw new AndroidConversationEventError('Conversation event offset exceeded the safe integer range.', 'CHATGPT_ANDROID_EVENT_OFFSET_LIMIT');
    }
    eventOffset += 1;
    let payload;
    try {
      payload = JSON.parse(event.data);
    } catch {
      return Object.freeze({ complete: false, ignored: true, eventOffset });
    }
    if (!isObject(payload)) {
      return Object.freeze({ complete: false, ignored: true, eventOffset });
    }

    if (payload.type === 'message_stream_complete') {
      return Object.freeze({ complete: true, terminal: 'message_stream_complete', eventOffset });
    }

    if (payload.type === 'resume_conversation_token') {
      if (typeof payload.token === 'string' && payload.token.length > 0 &&
          typeof payload.conversation_id === 'string') {
        resumeToken = payload.token;
        conversationId = payload.conversation_id;
        return Object.freeze({
          complete: false,
          eventOffset,
          resume: Object.freeze({ conversationId, token: resumeToken })
        });
      }
      return Object.freeze({ complete: false, ignored: true, eventOffset });
    }

    if (payload.type === 'stream_handoff') {
      if (!Array.isArray(payload.options) || !payload.options.some(isObject)) {
        return Object.freeze({ complete: false, ignored: true, eventOffset });
      }
      if (typeof resumeToken !== 'string' || typeof conversationId !== 'string') {
        throw new AndroidConversationEventError('Stream handoff requires a previously received resume token and conversation ID.', 'CHATGPT_ANDROID_EVENT_MISSING_RESUME_STATE');
      }
      if (typeof payload.conversation_id === 'string' && payload.conversation_id !== conversationId) {
        throw new AndroidConversationEventError('Stream handoff targets a different conversation.', 'CHATGPT_ANDROID_EVENT_CONVERSATION_MISMATCH');
      }
      return Object.freeze({
        complete: false,
        eventOffset,
        continuation: Object.freeze({ conversationId, eventOffset, token: resumeToken })
      });
    }

    if (payload.type === 'delta') {
      const context = {
        channel: payload.c === undefined ? deltaContext.channel : payload.c,
        operation: payload.o === undefined ? deltaContext.operation : payload.o,
        path: payload.p === undefined ? deltaContext.path : payload.p
      };
      if (context.channel !== undefined && typeof context.channel !== 'string') {
        throw new AndroidConversationEventError('Conversation delta channel must be a string.', 'CHATGPT_ANDROID_DELTA_INVALID_VALUE');
      }
      if (!DELTA_OPERATIONS.has(context.operation)) {
        throw new AndroidConversationEventError('Unknown conversation delta operation.', 'CHATGPT_ANDROID_DELTA_UNKNOWN_OPERATION');
      }
      decodeDeltaPath(context.path);
      if (payload.v === undefined && context.operation !== 'Remove') {
        throw new AndroidConversationEventError('Conversation delta value is required for this operation.', 'CHATGPT_ANDROID_DELTA_INVALID_VALUE');
      }
      Object.assign(deltaContext, context);
      return Object.freeze({
        complete: false,
        eventOffset,
        delta: Object.freeze({
          channel: context.channel,
          operation: context.operation,
          path: context.path,
          ...(payload.v === undefined ? {} : { value: payload.v })
        })
      });
    }

    if (isObject(payload.message)) {
      const message = payload.message;
      const role = isObject(message.author) ? message.author.role : undefined;
      if ((role !== 'assistant' && role !== 'tool') ||
          typeof message.id !== 'string' || message.id.length === 0) {
        return Object.freeze({ complete: false, ignored: true, eventOffset });
      }
      const content = isObject(message.content) && Array.isArray(message.content.parts)
        ? message.content.parts.filter((part) => typeof part === 'string').join('')
        : typeof message.content === 'string' ? message.content : '';
      const contentType = isObject(message.content) ? message.content.content_type : undefined;
      const reasoning = role === 'tool' || contentType === 'thoughts' ||
        contentType === 'reasoning_recap' || (message.recipient !== undefined &&
        message.recipient !== 'all' && message.recipient !== 'assistant');

      const update = { complete: false, eventOffset };
      const messageConversationId = typeof message.conversation_id === 'string'
        ? message.conversation_id : payload.conversation_id;
      if (typeof messageConversationId === 'string' && messageConversationId !== conversationId) {
        conversationId = messageConversationId;
        update.conversationState = Object.freeze({
          conversationId,
          parentMessageId: message.id
        });
      }

      if (reasoning) {
        update.reasoning = Object.freeze({ messageId: message.id, role, content, message });
      } else if (content.length > 0) {
        const previous = messageContent.get(message.id) || '';
        if (content.startsWith(previous)) {
          const delta = content.slice(previous.length);
          if (delta.length > 0) update.delta = delta;
        }
        if (messageContent.has(message.id)) messageContent.delete(message.id);
        else if (messageContent.size >= maxTrackedMessages) {
          messageContent.delete(messageContent.keys().next().value);
        }
        messageContent.set(message.id, content);
      }

      return Object.freeze(update);
    }

    return Object.freeze({ complete: false, ignored: true, eventOffset });
  }

  return Object.freeze({
    decode,
    get eventOffset() { return eventOffset; },
    get conversationId() { return conversationId; },
    get resumeToken() { return resumeToken; }
  });
}


function buildAndroidConversationResumeRequest(request, continuation) {
  if (!isObject(request) || !isObject(request.body) || !isObject(request.headers) ||
      typeof request.baseUrl !== 'string' || typeof request.path !== 'string') {
    throw new AndroidConversationEventError('A direct stream request with baseUrl, path, body and headers is required.', 'CHATGPT_ANDROID_RESUME_INVALID_REQUEST');
  }
  if (!isObject(continuation) || typeof continuation.conversationId !== 'string' ||
      typeof continuation.token !== 'string' || continuation.token.length === 0 ||
      !Number.isSafeInteger(continuation.eventOffset) || continuation.eventOffset < 0) {
    throw new AndroidConversationEventError('A valid stream continuation is required.', 'CHATGPT_ANDROID_RESUME_INVALID_CONTINUATION');
  }
  return Object.freeze({
    baseUrl: request.baseUrl,
    path: request.path.replace(/\/+$/, '') + '/resume',
    body: Object.freeze({
      conversation_id: continuation.conversationId,
      ...(typeof request.body.model === 'string' ? { model: request.body.model } : {}),
      offset: continuation.eventOffset,
      stream: false
    }),
    headers: Object.freeze({
      ...request.headers,
      'x-conduit-token': continuation.token
    })
  });
}

function nextAndroidConversationHandoffCount(currentCount) {
  if (!Number.isSafeInteger(currentCount) || currentCount < 0) {
    throw new AndroidConversationEventError('Handoff count must be a non-negative safe integer.', 'CHATGPT_ANDROID_RESUME_INVALID_COUNT');
  }
  const nextCount = currentCount + 1;
  if (nextCount > 3) {
    throw new AndroidConversationEventError('Android direct stream exceeded its three-handoff limit.', 'CHATGPT_ANDROID_RESUME_HANDOFF_LIMIT');
  }
  return nextCount;
}

function isAndroidConversationCloseAfterText(error, hasReceivedText) {
  if (hasReceivedText !== true || error === null || error === undefined) return false;
  const expected = 'The SSE connection closed after text has already been received';
  return error.message === expected || Boolean(error.cause && error.cause.message === expected);
}

async function* decodeAndroidConversationStream(source, options = {}) {
  const decoder = createAndroidConversationEventDecoder(options);
  for await (const event of parseServerSentEvents(source, options)) {
    const update = decoder.decode(event);
    yield update;
    if (update.complete) return;
  }
}

function dispatchAndroidConversationUpdate(processor, update) {
  if (!(processor instanceof AndroidConversationResponseProcessor) || !isObject(update)) {
    throw new AndroidConversationEventError('A response processor and decoded update are required.', 'CHATGPT_ANDROID_EVENT_INVALID_DISPATCH');
  }
  if (update.conversationState !== undefined) processor.conversationState(update.conversationState);
  if (typeof update.delta === 'string' && update.delta.length > 0) processor.append(update.delta);
  if (update.reasoning !== undefined) processor.reasoning(update.reasoning);
  if (update.entityReferences !== undefined) processor.entityReferences(update.entityReferences);
  if (update.dilResult !== undefined) processor.dilResult(update.dilResult);
  if (update.complete === true) processor.complete();
}

async function consumeAndroidConversationStream(source, processor, options = {}) {
  if (!(processor instanceof AndroidConversationResponseProcessor)) {
    throw new AndroidConversationEventError('A response processor is required.', 'CHATGPT_ANDROID_EVENT_INVALID_DISPATCH');
  }
  let eventOffset = options.eventOffset === undefined ? 0 : options.eventOffset;
  try {
    for await (const update of decodeAndroidConversationStream(source, options)) {
      eventOffset = update.eventOffset;
      dispatchAndroidConversationUpdate(processor, update);
      if (update.complete) return Object.freeze({ status: 'complete', eventOffset });
    }
    if (options.signal && options.signal.aborted) {
      processor.cancel();
      return Object.freeze({ status: 'cancelled', eventOffset });
    }
    return Object.freeze({ status: 'incomplete', eventOffset });
  } catch (error) {
    if (error && error.code === 'CHATJS_SSE_ABORTED') {
      processor.cancel();
      return Object.freeze({ status: 'cancelled', eventOffset });
    }
    if (isAndroidConversationCloseAfterText(error, processor.hasReceivedText())) {
      processor.complete();
      return Object.freeze({ status: 'complete', eventOffset, reason: 'transport_closed_after_text' });
    }
    processor.fail(error, error && error.code);
    return Object.freeze({ status: 'failed', eventOffset, error });
  }
}

class AndroidConversationResponseProcessor {
  constructor(listener, options = {}) {
    if (!isObject(listener)) {
      throw new AndroidConversationEventError('A response processor listener object is required.', 'CHATGPT_ANDROID_EVENT_INVALID_LISTENER');
    }
    if (!isObject(options)) {
      throw new AndroidConversationEventError('Response processor options must be an object.', 'CHATGPT_ANDROID_EVENT_INVALID_OPTIONS');
    }
    this.maxContentBytes = options.maxContentBytes === undefined ? 8 * 1024 * 1024 : options.maxContentBytes;
    if (!Number.isSafeInteger(this.maxContentBytes) || this.maxContentBytes < 1) {
      throw new AndroidConversationEventError('maxContentBytes must be a positive safe integer.', 'CHATGPT_ANDROID_EVENT_INVALID_OPTIONS');
    }
    this.listener = listener;
    this.content = '';
    this.contentBytes = 0;
    this.dirty = false;
    this.finished = false;
    this.hasDILResult = false;
    this.renderTimer = null;
  }

  append(text) {
    if (this.finished || typeof text !== 'string' || text.length === 0) return;
    const nextBytes = Buffer.byteLength(text, 'utf8');
    if (this.contentBytes + nextBytes > this.maxContentBytes) {
      throw new AndroidConversationEventError('Prepared conversation content exceeded maxContentBytes.', 'CHATGPT_ANDROID_EVENT_BUFFER_LIMIT');
    }
    this.content += text;
    this.contentBytes += nextBytes;
    this.dirty = true;
    if (this.renderTimer === null && !this.hasDILResult) {
      this.renderTimer = setTimeout(() => {
        this.renderTimer = null;
        this.flush(true);
      }, 16);
    }
  }

  flush(streaming = true) {
    if (this.finished || !this.dirty || this.hasDILResult) return;
    this.dirty = false;
    if (typeof this.listener.onPreparedContent === 'function') {
      this.listener.onPreparedContent(this.content, streaming);
    }
  }

  conversationState(value) {
    if (!this.finished && typeof this.listener.onConversationState === 'function') this.listener.onConversationState(value);
  }

  entityReferences(value) {
    if (!this.finished && typeof this.listener.onEntityReferences === 'function') this.listener.onEntityReferences(value);
  }

  reasoning(value) {
    if (!this.finished && typeof this.listener.onReasoning === 'function') this.listener.onReasoning(value);
  }

  dilResult(value) {
    if (this.finished) return;
    if (this.renderTimer !== null) {
      clearTimeout(this.renderTimer);
      this.renderTimer = null;
    }
    this.flush(true);
    this.hasDILResult = true;
    if (typeof this.listener.onDILResult === 'function') this.listener.onDILResult(value);
  }

  complete() {
    if (this.finished) return;
    if (this.renderTimer !== null) {
      clearTimeout(this.renderTimer);
      this.renderTimer = null;
    }
    this.flush(false);
    this.stop();
    if (typeof this.listener.onComplete === 'function') this.listener.onComplete();
  }

  fail(error, code) {
    if (this.finished) return;
    if (this.renderTimer !== null) {
      clearTimeout(this.renderTimer);
      this.renderTimer = null;
    }
    this.flush(false);
    this.stop();
    if (typeof this.listener.onError === 'function') this.listener.onError(error, code);
  }

  cancel() {
    this.stop();
  }

  stop() {
    this.finished = true;
    this.dirty = false;
    if (this.renderTimer !== null) {
      clearTimeout(this.renderTimer);
      this.renderTimer = null;
    }
  }

  hasReceivedText() {
    return this.content.length > 0;
  }
}

module.exports = Object.freeze({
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
});
