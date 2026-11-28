import ChatJS, {
  ChatJS as namedChatJS,
  ChatJSClient,
  ChatJSError,
  ServerSentEventError,
  createChatJS,
  parseServerSentEvents
} from 'ChatJS';
import type {
  ChatJSErrorOptions,
  ChatJSOptions,
  ChatJSStatus,
  ServerSentEvent,
  ServerSentEventOptions
} from 'ChatJS';

const options = { caller: 'typescript-consumer' } satisfies ChatJSOptions;
const client: ChatJSClient = createChatJS(options);
const directClient: ChatJSClient = new ChatJS.Client(options);
const status: ChatJSStatus = client.getStatus();
const errorOptions: ChatJSErrorOptions = {
  code: 'CONSUMER_ERROR',
  cause: new Error('underlying failure')
};
const chatError: ChatJSError = new ChatJS.Error('consumer failure', errorOptions);
const sseError = new ServerSentEventError('stream failure', {
  code: 'CHATJS_SSE_ABORTED',
  cause: chatError
});
const source = async function* (): AsyncGenerator<Uint8Array, void, unknown> {
  yield new Uint8Array();
};
const sseOptions: ServerSentEventOptions = {
  signal: new AbortController().signal,
  maxLineLength: 1024,
  maxEventBytes: 4096
};
const events: AsyncGenerator<ServerSentEvent, void, unknown> =
  parseServerSentEvents(source(), sseOptions);

client.on('close', () => {}).once('close', () => {}).off('close', () => {});
client.assertOpen().close();
directClient.close();
void ChatJS.create;
void ChatJS.parseServerSentEvents;
void namedChatJS;
void status;
void sseError;
void events;

// @ts-expect-error Client options must be a plain-object-shaped options value.
createChatJS(null);
// @ts-expect-error Error codes are strings.
new ServerSentEventError('bad options', { code: 123 });
// @ts-expect-error A close event has no payload.
client.on('close', (reason: string) => {});
// @ts-expect-error Status is a closed discriminated union.
const invalidStatus: ChatJSStatus = { state: 'open', implementationStatus: 'foundation-only' };
void invalidStatus;
