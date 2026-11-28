import ChatJS = require('ChatJS');

const options: ChatJS.ChatJSOptions = { caller: 'commonjs-consumer' };
const client: ChatJS.ChatJSClient = new ChatJS.Client(options);
const second: ChatJS.ChatJSClient = new ChatJS.ChatJSClient(options);
const state: ChatJS.ChatJSStatus = client.getStatus();
const failure = new ChatJS.Error('failure', {
  code: 'CHATJS_ERROR',
  cause: new Error('cause')
});
const streamFailure = new ChatJS.ServerSentEventError('stream failure', {
  code: 'CHATJS_SSE_ABORTED'
});
const source = async function* (): AsyncGenerator<Uint8Array, void, unknown> {
  yield new Uint8Array();
};
const events: AsyncGenerator<ChatJS.ServerSentEvent, void, unknown> =
  ChatJS.parseServerSentEvents(source(), {
    signal: new AbortController().signal,
    maxLineLength: 2048,
    maxEventBytes: 8192
  });

client.addListener('close', () => {}).removeListener('close', () => {});
client.assertOpen();
client.close();
second.close();
void ChatJS.create;
void state;
void failure;
void streamFailure;
void events;

// @ts-expect-error CJS error codes are also strings.
new ChatJS.ServerSentEventError('bad options', { code: false });
// @ts-expect-error Client status is read-only.
client.getStatus().state = 'closed';
