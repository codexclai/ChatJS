export interface ServerSentEvent {
  readonly type: string;
  readonly data: string;
  readonly lastEventId: string;
  readonly retry?: number;
}

export interface ServerSentEventOptions {
  signal?: AbortSignal;
  maxLineLength?: number;
  maxEventBytes?: number;
}

export interface ServerSentEventErrorOptions {
  code?: string;
  cause?: unknown;
}

export class ServerSentEventError extends Error {
  constructor(message: string, options?: ServerSentEventErrorOptions);
  readonly code: string;
}

export function parseServerSentEvents(
  source: AsyncIterable<Uint8Array>,
  options?: ServerSentEventOptions
): AsyncGenerator<ServerSentEvent, void, unknown>;

export interface ChatJSOptions {
  readonly [key: string]: unknown;
}

export interface ChatJSStatus {
  readonly state: 'initialized' | 'closed';
  readonly implementationStatus: 'foundation-only';
}

export interface ChatJSErrorOptions {
  code?: string;
  cause?: unknown;
}

export class ChatJSError extends Error {
  constructor(message: string, options?: ChatJSErrorOptions);
  readonly code: string;
}

export class ChatJSClient {
  constructor(options?: ChatJSOptions);
  readonly options: Readonly<ChatJSOptions>;
  readonly closed: boolean;
  getStatus(): ChatJSStatus;
  assertOpen(): this;
  close(): void;
  addListener(event: 'close', listener: () => void): this;
  addListener(event: string | symbol, listener: (...args: unknown[]) => void): this;
  on(event: 'close', listener: () => void): this;
  on(event: string | symbol, listener: (...args: unknown[]) => void): this;
  once(event: 'close', listener: () => void): this;
  once(event: string | symbol, listener: (...args: unknown[]) => void): this;
  off(event: 'close', listener: () => void): this;
  off(event: string | symbol, listener: (...args: unknown[]) => void): this;
  removeListener(event: 'close', listener: () => void): this;
  removeListener(event: string | symbol, listener: (...args: unknown[]) => void): this;
  prependListener(event: 'close', listener: () => void): this;
  prependListener(event: string | symbol, listener: (...args: unknown[]) => void): this;
  prependOnceListener(event: 'close', listener: () => void): this;
  prependOnceListener(event: string | symbol, listener: (...args: unknown[]) => void): this;
  removeAllListeners(event?: string | symbol): this;
  emit(event: 'close'): boolean;
  emit(event: string | symbol, ...args: unknown[]): boolean;
  listenerCount(event: string | symbol): number;
  eventNames(): Array<string | symbol>;
  getMaxListeners(): number;
  setMaxListeners(count: number): this;
}

export function createChatJS(options?: ChatJSOptions): ChatJSClient;

declare const ChatJS: {
  readonly Client: typeof ChatJSClient;
  readonly Error: typeof ChatJSError;
  readonly create: typeof createChatJS;
  readonly ChatJSClient: typeof ChatJSClient;
  readonly ChatJSError: typeof ChatJSError;
  readonly createChatJS: typeof createChatJS;
  readonly ServerSentEventError: typeof ServerSentEventError;
  readonly parseServerSentEvents: typeof parseServerSentEvents;
};

export { ChatJS };
export default ChatJS;
