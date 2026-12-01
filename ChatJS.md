# ChatJS — Node.js Module Documentation

This is the user-facing documentation for the **ChatJS Node.js module**. It is separate from the ChatJS Project's engineering memory in `/docs`.

## Overview

ChatJS is one conventional, general-purpose Node.js client module that consolidates the actual client-side capabilities and workflows of **ChatGPT mobile, ChatGPT desktop, and Codex CLI** under the single package name and API, **ChatJS**. These are three client/source families implemented through one Node.js module, not three separate packages or runtime products consumers need to install and launch.

The goal is to adapt the real client behavior to Node.js—not to imitate visible feature names, substitute a different model service, or recreate ChatGPT's server. The supplied APK/MSIX contents are the technical references for the client-side implementation. This includes code and compiled modules, request and response construction, payload schemas, serialization, transport, connection/authentication/session flows, local state, tools, and packaged resources. A client interface must not be dismissed solely because public developer documentation does not describe it.

ChatJS must remain reusable across different Node.js applications, hosts, operating systems, and deployment environments. It is not a device-specific mobile/desktop app and does not assume particular hardware. ChatJS is independent and is not affiliated with or endorsed by OpenAI.

## Runtime compatibility

The package declares **Node.js >=22**. CI runs the complete `npm run check` suite on Node.js 22.x, 24.x, and 26.x across Ubuntu 26.04 and Windows Server 2025; all six jobs have passed 233 tests, archive/manifest checks, installed CommonJS/ESM consumers, and NodeNext TypeScript fixtures. The macOS 15 Intel matrix is configured; Node.js 24.19.0 has passed the same checks, while the Node.js 22.x and 26.x jobs remained queued at the latest inspection. Host-adapter and architecture-specific behavior remain separately unverified.

## Product shape

Intended areas include:
- actual ChatGPT mobile and desktop client connection, request/response, transport, authentication/session, and streaming behavior;
- ChatGPT conversations, threads, context, projects, instructions, memory, files, attachments, images, video, voice, search, and tools where supported by the clients;
- Android cloud Work and Windows local Work as separate execution surfaces;
- Codex CLI-equivalent ChatGPT-backed coding-client workflows, including sessions/threads, task and event streaming, tools, local workspaces/files, command/test operations, approvals and artifacts where evidenced;
- optional host adapters for browser, voice, image, camera, microphone, screen, filesystem, process, or desktop facilities where the consuming environment provides the relevant mechanism.

The portable core must remain usable without a particular camera, microphone, screen, browser, operating system, or device API. ChatGPT is the only AI service target; ChatJS is not a multi-provider AI SDK, replacement app, server, or background daemon. Codex CLI is an in-scope capability family to implement inside ChatJS, not a subprocess dependency: consumers should not need to install or run the separate Codex executable or a Codex app-server for ChatJS to provide its implemented Codex workflows.

The long-term target includes comprehensive coverage, dynamic capability awareness, extensive safe customization/control, async and concurrent operations, true real-time streaming where supported, responsive and measured lightweight performance, current compatibility, and consumer-controlled long-running operation. These are requirements to implement and verify, not claims that every capability currently works everywhere or that ChatJS guarantees external-service uptime. Customization must never bypass authentication, entitlements, first-party security checks, or other safety boundaries. See [the Product and Engineering Standard](https://github.com/codexclai/ChatJS/blob/main/docs/PRODUCT_STANDARD.md) for the complete target and acceptance gates.

Every capability evidenced by the supplied first-party clients is within the product's candidate coverage. Feature-domain labels do not limit scope; implementation readiness depends on verified client behavior, legitimate service support, authorization, entitlements, and host capabilities. Verify real implementation and authorization rather than inferring support from a feature name.

## Client-package references

The supplied Android app bundle and Windows installer are retained in ChatJS Project → Sources. Android is an XAPK containing the base APK and required splits. Windows is stored as two sequential installer pieces that must be joined in order before use. See `docs/REFERENCE_APK.md` and `docs/REFERENCE_DESKTOP.md` for source layout, verification, and limitations.

Project Sources are the normal source location. The personal Library is outside the normal workflow and is not a primary or routine source. Access it only when a concrete task makes specific material genuinely useful, necessary, and accessible. Any such material must be under a folder named `ChatJS Project` and limited to authentic, necessary sources and useful original findings.

The persistent browser profile `ChatJS` is the sole reusable default for ChatJS browser work. Never sign out of its Google or ChatGPT sessions or clear, reset, replace, delete, or recreate the profile. Temporary browser sessions are allowed only when genuinely required and must not be saved as additional reusable profiles.

## Current implementation

The repository currently provides:
- CommonJS and ECMAScript module entry points;
- a minimal client factory and constructor;
- a typed base error;
- basic lifecycle state, open-state validation, and idempotent close behavior;
- TypeScript declarations;
- a generic, bounded, cancellable Server-Sent Events parser for async byte streams;
- a private Android protocol helper for the generated model-catalog and chat-requirements routes and response schemas, including the default requirements-token fail-closed decision. It is side-effect-free and does not make requests, authenticate, or perform device attestation;
- a private Android first-party authentication validation helper for bearer tokens, account IDs, HTTP header names/values and trusted API origins. It does not authenticate users or perform network requests;
- a private Android authenticated-request policy helper that builds source-traced bearer/account headers, JSON headers/body bytes and the bounded 401 recovery decision. Its header builder reuses the Android source-backed bearer-token and account-ID validators; it does not send requests or refresh credentials. The validation parity change passed CI run 46163168374 (167/167 tests, archive build/extraction and installed CommonJS/ESM smoke tests) and CodeQL run 46163168380;
- a private Android P-256 ES256 signature-format helper that converts DER-encoded ECDSA signatures into fixed-width 64-byte `r || s` form. It does not sign data, manage keys, access a keystore or implement DPoP;
- a private Android P-256 public-key JWK formatter that emits the source-observed `kty`, `crv`, `x`, and `y` fields from affine coordinates. It does not generate/load keys, sign, access a keystore or create a DPoP request;
- private Android LoginAuth schema helpers for the shared Lql8 errors model and nested about_you, email OTP, contact-verification, create_account_password, login_password, login_passkey, workspace, external_url and token_exchange payloads. A private common response-envelope decoder now accepts the 15 explicit source discriminator labels, dispatches those nine decoded payload variants, and preserves six known but unresolved payload variants as opaque objects; the final fallback discriminator remains deliberately unsupported until its source contract is traced. These helpers validate source-backed DTOs only; they do not submit credentials, perform passkey ceremonies, authenticate or send requests. The LoginAuth envelope implementation/test changes passed CI run 46162580007 (166/166 tests), archive extraction and installed ESM/CommonJS smoke tests; CodeQL run 46162580030 also passed. Subagent 4's private bearer-header validation parity change passed CI run 46163168374 (167/167 tests, archive build/extraction and installed ESM/CommonJS smoke tests) and CodeQL run 46163168380;
- a private Android DPoP compact-JWS serializer that builds the source-traced `typ`/`alg`/`jwk` header, `htm`/`htu`/`iat`/`jti`/`ath` payload and appends a host-supplied 64-byte ES256 signature; its clock helper applies a supplied server-minus-local epoch-second offset. It does not generate timestamps/IDs, sign, access a keystore, acquire/persist clock state, refresh tokens or perform authenticated requests.

Android LoginAuth BodyIntegrityPlugin is source-traced separately: the shared/derived Ktor client relationship, host allow-list, success/failure headers and body preservation are documented in docs/ANDROID_CLIENT_PROTOCOL_FINDINGS.md. This is not a ChatJS implementation; no Play Integrity provider, attestation, secure host adapter or authenticated transport is available.

The real ChatGPT connection, authenticated and accountless session lifecycle, and product-specific chat/Work workflows are not implemented yet. The SSE parser is only a reusable framing primitive; it does not send requests or interpret ChatGPT-specific payloads. Android source analysis has identified a guest-session state/storage subsystem and a guest-welcome presentation model. The welcome CTA action-29 click path reaches the login-child/onboarding coordinator, which reads current local session state and reconciles login-flow events; it is not proven to start a new guest session. A separate local guest-start path is dispatched by `Lt891` in `La991.G`: the `W891.a` branch instead forwards the current `Lw4h0` value to `Lcq41.e` and returns. Candidate `Lt891(5)` and `Lt891(6)` producers have been located in WebView and ConversationSidebar callback code. The WebView callback is supplied through `Llal1.h` or `Lej10.c`/`Ljpc`; the ConversationSidebar callback is forwarded through `Lp1w`/`Le2w.e` and parent `Le2w.j`/`Le2w.c` inputs. A scan found no direct call-site or method-handle reference to `La991.G` outside its definition, but `La991` extends `Lv6a` and `Lv6a.H(Louf0)` invokes virtual `G(Louf0)`, so dynamic dispatch through a generic callback is possible. The known `Le6` bridge is created in Composer / FreeThinkingGaugeNuxHost and is not proven to be the callback supplied to the WebView or ConversationSidebar; neither candidate is proven to capture this `La991` instance. A separate conversation-level path is now proven: `Ljqk0` (the conversation coordinator, holding both `Lks31` AuthSession and `Lgs31` guest SessionManager) handles a guarded `Lkmk0` event by launching `Lps30` label 16. That branch logs the MessageStreamingService no-messages/all-unsupported condition, emits `MessageNotFoundException`, then calls `Lgs31.b` using event-derived reason/detail values. This is local conversation session-start/recovery coordination, not a recovered guest HTTP request; the `Lkmk0` producer/reason semantics and whether remote creation follows remain unknown. Its Compose callback is now traced: `Lxjk1.f` captures the supplied `Lgqk0` ViewModel in `Llu2`, whose event adapter calls virtual `Lv6a.G` on that same receiver; when supplied a `Ljqk0`, dispatch reaches that coordinator instance. The Android Statsig initialize/cache path is also mapped, but effective response-cache age/offline precedence and minimum necessary user metadata remain open; SDK telemetry is excluded. The separate `La991`/`Lt891` path also reaches local `Lgs31.b → Lau31.G`. The guest create/refresh HTTP request and actual composer send route are still unverified. These are research findings, not implemented ChatJS capabilities.

## Installation

```bash
npm install github:codexclai/ChatJS
```

## Usage

### CommonJS

```js
const ChatJS = require('ChatJS');
const client = ChatJS.create();
console.log(client.getStatus());
client.close();
```

### ECMAScript modules

```js
import ChatJS from 'ChatJS';
const client = ChatJS.create();
console.log(client.getStatus());
client.close();
```

## Public API

### `ChatJS.create(options?)`

Creates and returns a `ChatJS.Client`. Options must be a plain object when supplied. The client keeps a shallow frozen copy. Invalid options throw `ChatJS.Error` with code `CHATJS_INVALID_OPTIONS`.

The current foundation client makes no network requests and collects no telemetry.

### ChatJS.parseServerSentEvents(source, options?)

Parses an AsyncIterable<Uint8Array> as a Server-Sent Events stream and returns an async iterator of frozen events:

    {
      type: 'message',
      data: '...',
      lastEventId: '...',
      retry: 1000 // present when a valid retry field has been received
    }

It handles incremental UTF-8 decoding, split line endings, multiline data fields, persistent event IDs and retry values, comments and unknown fields. Genuine Uint8Array chunks from other JavaScript realms are accepted; other typed-array/DataView inputs are rejected. Large source chunks are decoded in bounded 16 KiB windows to limit transient text allocation and preserve incremental delivery. options.signal aborts a pending read; maxLineLength and maxEventBytes bound parser input (defaults: 1 MiB and 8 MiB), with each UTF-8 field line counted once toward the event limit. On cancellation, parse failure, or early consumer close, the parser requests the underlying iterator's return() method without waiting for it to settle. This keeps cancellation prompt for stalled/non-cooperative iterators; the source still must cooperate with return()/its own abort mechanism to release resources it controls.

This is not a ChatGPT connection, reconnection policy, authentication mechanism or product-specific event decoder. The caller must perform an explicit authorized request and pass its response body stream to the parser.

ChatJS.ServerSentEventError exposes a code for invalid input/options, malformed chunks, size limits, cancellation and stream failures.

### `new ChatJS.Client(options?)`

Constructs a client directly using the same input validation as the factory.

### `client.getStatus()`

Returns a frozen status snapshot:

```js
{
  state: 'initialized', // or 'closed'
  implementationStatus: 'foundation-only'
}
```

This identifies the current implementation as a foundation. It does not imply that the real ChatGPT integration or planned workflows are available.

### `client.assertOpen()`

Returns the client when it is open. Throws `ChatJS.Error` with code `CHATJS_CLIENT_CLOSED` after close.

### `client.close()`

Closes the client, emits one close event, and removes event listeners even if a close listener throws. A listener exception is propagated with normal Node.js EventEmitter semantics; cleanup still runs. Repeated calls are safe.

### Events and errors

The client extends Node.js `EventEmitter` and currently emits one `close` event. `ChatJS.Error` extends `Error` and exposes a `code` property.

| Code | Meaning |
| --- | --- |
| `CHATJS_ERROR` | General ChatJS error |
| `CHATJS_INVALID_OPTIONS` | Client options were not a plain object |
| `CHATJS_CLIENT_CLOSED` | An operation requiring an open client was attempted after close |
| `CHATJS_SSE_INVALID_INPUT` | The SSE source is not an async iterable |
| `CHATJS_SSE_INVALID_CHUNK` | The SSE source yielded a non-byte chunk |
| `CHATJS_SSE_LINE_LIMIT` | An SSE line exceeded the configured limit |
| `CHATJS_SSE_EVENT_LIMIT` | An SSE event exceeded the configured limit |
| `CHATJS_SSE_ABORTED` | The SSE iteration was aborted |

Errors must not expose credentials or private user content. Expand the error catalogue only when real capabilities are implemented.

## Module formats and TypeScript

CommonJS exposes `ChatJS.Client`, `ChatJS.Error`, `ChatJS.create`, `ChatJS.ServerSentEventError` and `ChatJS.parseServerSentEvents`. ESM exposes a default ChatJS object and named exports `ChatJS`, `ChatJSClient`, `ChatJSError`, `createChatJS`, `ServerSentEventError` and `parseServerSentEvents`. TypeScript uses format-specific `types/index.d.cts` (CommonJS `import = require`) and `types/index.d.mts` (ESM named/default imports) declarations through the conditional export map; `types/index.d.ts` remains the legacy fallback. Strict NodeNext ESM and CommonJS consumer fixtures compile as part of `npm run check`.

## Distribution archive

Run:

```bash
npm run archive
```

This creates `dist/ChatJS.tar.gz`. The archive manifest includes every tracked `src/**/*.cjs` and `src/**/*.mjs` module, package metadata, the public guide, license and all three TypeScript declaration files. `npm run test:package` checks the exact archive file list, verifies every package export target is present, extracts the package into a temporary consumer, tests installed CommonJS/ESM export parity, and compiles strict NodeNext ESM/CommonJS fixtures. CI installs the pinned TypeScript development dependency with `npm ci`, runs the complete check, repeats installed-module smoke tests, and uploads the archive as a workflow artifact. The archive excludes tests, GitHub configuration and private reference packages. It is not a numbered release.

## Engineering and privacy principles

- Target the actual ChatGPT mobile/desktop client behavior evidenced in the supplied packages; do not substitute Platform API/key workflows or another inference provider.
- Use client-side request, payload, connection, and authentication/session implementation evidence even when public developer documentation does not cover the interface.
- Do not bypass authentication, account authorization, access controls, or entitlements. Never hardcode, log, publish, or commit user credentials/session material.
- No telemetry, analytics, tracking, ads, profiling, hidden data collection, background reporting, phone-home, or remote diagnostics.
- No unsolicited network requests or automatic content uploads. Network activity must result from an explicit ChatJS operation.
- Host-specific facilities are optional; the portable core must not assume particular hardware or a specific host.
- Predictable async behavior, cancellation, timeouts, concurrency, backpressure, errors, and cleanup.
- Validate inputs and protect user data.
- No fake output, silent no-ops, or misleading compatibility claims.
- Keep Git work on `main`; do not create branches or worktrees.

For product evidence, architecture, capability status, and continuity, see [the ChatJS project documentation](https://github.com/codexclai/ChatJS/tree/main/docs).

## Latest reference research status — 2026-11-25

The Android source has now been disassembled at method level for the authenticated direct-response sender, generated conversation API client and conversation event decoder. Exact direct-send, parent lookup and chat-requirements routes; the selected-user-message request body; default requirements-integrity behavior; device-integrity adapter boundary; stream handoff/delta operations and path limits are recorded in `docs/ANDROID_CLIENT_PROTOCOL_FINDINGS.md`. These are source findings only: ChatJS has not implemented the connection, serializers, integrity providers or product-specific stream. A scan of all 111 decompressed Valdi modules found no `/backend-anon` route string, so Android guest create/refresh and guest composer routes remain unknown.

The reconstructed Windows desktop package contains a local coding-agent path that spawns its bundled `codex.exe` through a stdio app-server host, as well as a distinct authenticated ChatGPT/OpenAI fetch bridge. This does not prove the exact UI mapping for every Windows Work feature. ChatJS implements Codex CLI client capabilities inside its own Node.js module, without depending on the separate executable or app-server; Windows local Work and Android cloud Work remain separate.

These source findings do not change the API status above: the production module is still foundation-only and makes no ChatGPT service requests.

## Current implementation priority

The long-term goal remains the complete combination of ChatGPT Android/mobile, ChatGPT Windows/desktop, and Codex CLI capabilities in one Node.js module. The current execution phase is to complete ChatGPT Android's full non-Work experience first; Android Work, Windows/Desktop, and Codex CLI are parked until that phase is genuinely complete and tested. This changes task order only, not product scope.


## Additional Android source trace — streaming and attachments

The current Android non-Work reverse-engineering record now includes the streaming host/worker message protocol, request correlation, direct SSE transport, separate continuation request, resume token/offset handling, and three-handoff ceiling. The direct continuation appends /resume to the original route, sends conversation_id, optional model, offset and stream:false, and adds x-conduit-token; it is not a replay of the original send payload.

The upload client is method-level traced through POST /backend-api/files reservation, Estuary multipart versus signed-storage PUT, and POST /backend-api/files/process_upload_stream. It validates a narrow trusted HTTPS destination set and keeps ChatGPT session credentials off external signed PUT requests. Android picker limits are ten files, 20 MiB each, and 25 MiB total; accepted document/image types and the 32,768-pixel image dimension ceiling are recorded in docs/ANDROID_CLIENT_PROTOCOL_FINDINGS.md.

A small internal attachment-policy validator now ships in the module archive with deterministic tests. It is not a public API or an uploader and does not make network requests. The module still has no ChatGPT authentication, conversation transport, stream processing, attachment transfer, or end-to-end product workflow.


## Further Android streaming source detail

The event decoder's core dispatch and the listener-facing processor have been traced beyond the route/worker layer. It advances eventOffset on every non-DONE event before payload decoding, stores valid resume-token events, returns a nonterminal conversation-bound continuation for accepted stream_handoff events, and distinguishes [DONE] and message_stream_complete terminal markers. Message updates separately track assistant text suffixes by message ID, reasoning, conversation-state transitions, model-written DIL payloads, and entity-reference snapshots.

The separate response processor batches Markdown parsing/rendering at 16 ms, forwards distinct content/state/DIL/entity/reasoning callbacks, flushes pending content before completion or failure, delays final completion when a final update has been emitted, and clears timers on stop. Cancellation does not fabricate a completion callback. See docs/ANDROID_CLIENT_PROTOCOL_FINDINGS.md. These are static source findings, not a working ChatJS conversation feature.


## Additional Android integrity-provider findings

The direct sender's requirements-integrity provider has a strict fail-closed rule: it returns the requirements token header only when none of the returned turnstile/proofofwork/so descriptors is marked required. When additional device integrity is required, the default provider throws. The client selects a separate native provider only with Valdi runtime version 11 or later and a resolved native service.

The native adapter accepts legitimate session/account/backend/conversation context, forwards a one-shot success or failure, and supports cancellation. It validates returned header arrays and refuses malformed names, unsafe values or mismatched lengths. It accepts only an exact one-key app_attest_challenge body patch with a non-empty value. The internal native service and its availability in the supplied public Android package are not yet proven. See docs/ANDROID_CLIENT_PROTOCOL_FINDINGS.md; no integrity bypass or fabricated challenge response is implemented.


## Android native integrity availability

The supplied public Android APK includes the native device-integrity factory and service classes, but its actual worker checks the application package name against com.openai.chatgpt.internal and throws before making requests when it differs. The supplied public XAPK is com.openai.chatgpt. Thus the implementation is bundled but not usable by the supplied public app package. It must not be bypassed or imitated. See docs/ANDROID_CLIENT_PROTOCOL_FINDINGS.md. The Node.js runtime still has no native integrity provider or authenticated ChatGPT request path.


## Additional Android native integrity DEX detail

The method-level DEX trace confirms the native response callback returns DeviceIntegrityResponse with bodyPatchJson=null. The token bundle JSON containing bot_token, play_integrity_token and chat_requirement_token is carried in X-Sentinel-Payload; this is not the Valdi app_attest_challenge body patch. Other returned headers are OpenAI-Sentinel-Chat-Requirements-Token, OAI-Client-Type, OAI-Device-Id, OAI-Package-Name and User-Agent.

The native HTTP helper sends authenticated POST JSON with redirects disabled and 30-second connect/read timeouts, stores Set-Cookie through CookieManager, checks for a valid secure first-party device-verification cookie, bounds response reads and disconnects the connection on cancellation. It obtains one Standard Integrity token using 256 fresh SecureRandom bytes as a nonce, then a separate token using SHA-256 of ordered account/conversation/device/parent identity JSON. The internal request body uses package_name, nonce, integrity_token and device_id. An app-private random install UUID is persisted at oai_device_integrity/device_id.

The DEX helper's User-Agent is ChatGPT/1.2026.209 (build 2620909), while the supplied XAPK is 1.2026.321 (code 2632129). The discrepancy is unverified. The worker requires com.openai.chatgpt.internal and rejects the public com.openai.chatgpt package before HTTP. Do not port the internal-only request as public behavior or generate its attestation token.


## Android schema helper status — 2026-11-25

An internal helper now builds the source-traced `GET /backend-api/models` query and `POST /backend-api/sentinel/chat-requirements` descriptor, and validates the generated `ModelCatalogResponse` and `ChatRequirementsResponse` shapes. It preserves unrecognized fields and mirrors the generated decoder's optional-field behavior: omission is accepted, while `null` is validated as a present value and rejected when the declared type does not match. The default requirements-header decision returns the actual non-empty token only when no `turnstile`, `proofofwork`, or `so` challenge is marked required; otherwise it fails closed with a device-integrity-required error.

This is an internal pure helper, not a public API, authenticated transport, model-catalog fetch, challenge solver, device-integrity provider, or conversation workflow. No live ChatGPT request is made. The supplied Android public package's native integrity worker has an internal-package gate and is not bypassed.


## Android authentication validation helper — 2026-11-25

The private `src/chatgpt/android-auth-validation.cjs` module ports the validation predicates and character/domain patterns observed in the supplied Android `oai_authentication_session.valdimodule`: bearer-token syntax, account-identifier syntax, HTTP header-name/value safety, and trusted HTTPS API origins under the observed ChatGPT/OpenAI production and staging domains.

This module only returns validation booleans. It does not acquire, accept, refresh, save, or revoke credentials; does not select an account; does not build authenticated requests; and does not implement the app's Android secure credential store or interactive sign-in. The origin-relative path primitive and the account-service space/fragment gate have now been reconstructed and are included as separate private predicates; neither is wired to transport. No credentials or session data from an account are stored in ChatJS.


## Android source census and authentication method findings — 2026-11-25

The supplied Android 1.2026.321 XAPK has 111 decompressed Valdi modules; all were counted and hashed. A per-module census and 19 route-like string candidate groups are recorded in [the Android module inventory](docs/ANDROID_CLIENT_MODULE_INVENTORY.md). The older extracted APK snapshot's 121-module count is from a different artifact. Package markers and route-like strings are discovery leads only, not proof of active workflows or user entitlement.

Method-level bytecode reconstruction now verifies authentication regex flags and both layers of request-path validation. The generated account-check operation is GET `/backend-api/accounts/check/v4-2023-04-27` with no query/body fields in its descriptor. Seven authentication-session entries were decoded using a temporary reader pinned to Valdi commit `f5bc2dcfcb880109c908e0675968cb532231ca71`; no Android functions were executed. The generated account response and initial account-selection behavior are now method-decoded; see the account-check section below.

The private authentication helper includes seven pure validation predicates and ten focused tests. It still does not implement login, credentials, secure storage, refresh, DPoP, account selection, authenticated HTTP or integrity exchange. See [the protocol findings](docs/ANDROID_CLIENT_PROTOCOL_FINDINGS.md).

## Android authentication account-check schema — 2026-11-25

The private `src/chatgpt/android-authentication-api-schema.cjs` module reconstructs the generated `GET /backend-api/accounts/check/v4-2023-04-27` descriptor and response decoder. `accounts` is an object map keyed by account ID, not an array. The helper validates nested optional account fields, their nullable-string/boolean types, and the optional `account_ordering` string array while preserving additional fields.

It also mirrors the controller's initial account choice preparation: explicit ordered IDs first, remaining map keys second, invalid/inaccessible/deactivated entries excluded, duplicate normalized IDs removed, and a credential-matching `accountId` preferred before falling back to the first eligible account. Twelve tests cover these contracts. This is a private pure helper, not login, an account picker UI, account switching, credential persistence, authenticated HTTP or a ChatGPT session. No account data or credentials are stored, and no network request is made.


## Android account-switch source findings — 2026-11-25

The Android controller's separate `selectAccount` method is now method-decoded. It accepts a requested choice but resolves the canonical account entry by ID from the current session's account list. It no-ops outside an allowed signed-in state or for an unknown/already-active ID; otherwise it cancels current validation, clears revalidation, advances the operation generation, rebuilds an account-bound session and updates in-memory `SignedIn` state. Secure persistence is started afterward without being awaited; its rejection is handled by a warning rather than a rollback in this method. The method makes no new account-check request and does not render the selection UI.

These are Android source findings only. ChatJS still has no login, account-switching controller, session persistence or authenticated network path. The UI caller and underlying encrypted store durability contract remain open. See `docs/ANDROID_CLIENT_PROTOCOL_FINDINGS.md`.


## Android authentication restore/sign-in findings — 2026-11-25

The Android authentication controller's restore and sign-in orchestration is now method-reconstructed. Restore loads its saved credential, restores a native session when `nativeSessionId` is present, verifies the restored native ID, checks operation generation and only then establishes the session. Direct access-token sign-in validates the trimmed bearer token and account before saving the session; the controller enters `SignedIn` only after that save succeeds. Interactive sign-in gates on first-party host/method support, foreground state and operation generation, and distinguishes a renewable native Browser sign-in from a host-interactive credential request. Failed unfinished native sessions are cleared where possible.

These findings reinforce that a token-only request shortcut is not Android sign-in parity. ChatJS still does not implement authentication, native credential callbacks, secure credential storage, restore or authenticated transport. See the detailed limits and branch behavior in `docs/ANDROID_CLIENT_PROTOCOL_FINDINGS.md`.


## Android credential-store record findings — 2026-11-25

The Android store factory and wrapper methods are now method-decoded. It uses a browser memory-only store, a fail-closed unavailable store, or a `PersistentStore` configured with encryption enabled, batch writes disabled, and lifecycle-sensitive foreground admission. The persistent namespace/key/user metadata are recorded in the protocol findings. The wrapper JSON-serializes records; the underlying PersistentStore owns encryption.

Private `src/chatgpt/android-auth-credential-record.cjs` now decodes/builds the version-1 credential envelope, validates the optional account/session snapshot, distinguishes bearer-token and native-session identity, and extracts a finite JWT `exp` value only for cache metadata. Sixteen deterministic tests cover the record contract. This is not a storage adapter: ChatJS still performs no credential persistence or encryption, and the actual encryption/key/keystore/atomicity semantics remain open. A durable ChatJS auth implementation must require a genuine secure-storage host capability and fail closed without it.


## Android rejected-credential recovery findings — 2026-11-25

The Android `OAIRequestCredential` module's response schema and recovery branch order are now method-decoded. Nested `detail.error.code` handles revoked/invalidated tokens; `detail.code` distinguishes SSO-required from expiry/renewal; top-level `error.code`/`type` handles revocation and SSO but not token expiry. The native helper reports revoked/SSO to its request-credential context and requests a new access token only when the caller-supplied renewal flag is truthy.

Private `src/chatgpt/android-request-credential-recovery.cjs` implements the schema decoder, pure classification and an explicit side-effect plan with 17 tests. It does not call native session methods, invalidate credentials, refresh a token, retry a request or handle SSO. Those session-context behaviors remain outside ChatJS until fully reconstructed.


## Android native credential bridge findings — 2026-11-25

The Android Valdi package's native credential adapter is now method-decoded at the wrapper boundary. It is enabled only behind a compiler-runtime version check and a configured renewable-authentication service. The wrapper exposes a cancellable `signIn` task plus `restore`, `accessToken` and `clear`. Returned credentials are checked for a non-empty native session ID and valid bearer-token syntax; the service exports Browser/Codex method values and Cancelled/Network/Rejected/Unavailable/Unknown failure kinds.

The actual native `CompilerIntrinsics` implementation and callback invocation guarantees (including `onCleared`) are not present in the inspected JavaScript interface modules. This does not make native authentication portable to Node.js and is not implemented in ChatJS. `OAIAuthenticationMethod.Codex` is an Android sign-in method value, not Codex CLI feature support.


## Android native authentication interface and requestCredential wiring — 2026-11-25

The supplied Android DEX now confirms the exact native interface signatures: `OAIAuthenticationService.signIn(method, completion)` and `OAIRenewableAuthentication` signIn/restore/accessToken/clear. Renewable credential completion has distinct `onCredential(nativeSessionId, accessToken)`, `onCleared()`, and `onFailure` callbacks; clear receives nativeSessionId, accountId and the SSO boolean. Browser/Codex are capability flags/method values, while failure kinds are Cancelled/Network/Rejected/Unavailable/Unknown. Generated DEX adapters forward these methods to Kotlin function closures; they do not contain the actual host service implementation.

The Android controller's rejected-credential context delegates revocation to native `clear(nativeSessionId, accountId, requiresSSO, completion)` and token renewal to native `accessToken(nativeSessionId, accountId, completion)`. It checks operation generation and requires the returned nativeSessionId to exactly match before using the returned token. The actual closures, onCleared settlement, native clear side effects, DPoP material and replay/SSO policy remain unresolved and are not implemented in ChatJS.


## Android authenticated bearer request and replay findings — 2026-11-25

The compiled `OAIBearerAPIService` is now method-decoded. Its private request policy uses `Accept`, `Authorization: Bearer ...`, optional `ChatGPT-Account-Id`, JSON `Content-Type` only when a body exists, and an optional Sheep gateway header behind the source runtime/option gate. The source supports GET/POST/PUT/DELETE/PATCH through an injected transport.

An eligible 401 (not cancelled, exactly status 401, response body defined) is classified through `OAIRequestCredential`. No returned replacement token means the original 401 is preserved; a replacement token causes one replay of the same request with further renewal disabled. The renewal flag respects the runtime-377 `disableAutomaticRetries` gate. Revocation/SSO reporting remains distinct from renewal.

Private `src/chatgpt/android-authenticated-request-policy.cjs` implements only the pure header/body/renewal/replay decisions, with 13 tests. It does not implement HTTP, account sessions, token retrieval, request replay, native clear, DPoP or first-party integrity. ChatJS still has no authenticated transport or live login/renewal workflow.

 
## Android native provider and DPoP source findings — 2026-11-25

All ten DEX files in the supplied Android base APK were swept for native authentication service implementations and platform-service construction. The only direct interface implementors found were generated Kotlin-function adapters; the actual authentication provider closure was not located in this direct DEX call graph. The platform-service container has typed authentication fields but its ordinary no-argument builder path leaves them unset. The provider may be injected through CompilerIntrinsics/native runtime or another reflective path, so this is a bounded unknown—not evidence that Android lacks a provider.

The DEX also reveals Android's DPoP subsystem: key aliases under openai.login.dpop., persisted alias/pending-deletion metadata, AndroidKeyStore EC/secp256r1 keys, SHA256withECDSA signatures, dpop+jwt / ES256 JWS constants, DPoP-vs-Bearer authentication-provider selection from parsed `WWW-Authenticate` challenges, a separate DPoP proof plugin/provider and OAuth refresh via https://auth.openai.com/oauth/token. It recognizes refresh-token reuse, token expiry and invalid-DPoP-proof responses, including a proof-timestamp-correction path. The full proof claims, any DPoP server-nonce transport/consumption, native key/provider closure, full refresh schema and remaining retry semantics remain unverified. Correction: the sole `X-Nonce` literal reference found is a RevenueCat header, not proven ChatGPT DPoP behavior. The OAuth refresh timestamp source and one explicit correction retry were subsequently traced to the HTTP Date response header.

ChatJS still does not implement native authentication, DPoP, secure key storage, token refresh or authenticated HTTP. Do not copy/export AndroidKeyStore keys, fabricate proofs or replace DPoP with a bearer-only shortcut. A future Node integration needs a real host secure non-exportable signing capability and the complete first-party protocol; otherwise it must fail closed. No DPoP key or credential was used, and no network request was made.


## Android DPoP HTTP Date timestamp correction findings — 2026-11-26

The Android OAuth refresh coroutine reads the response's HTTP `Date` header, parses it using the client's date-format parser and converts its millisecond timestamp to epoch seconds. The timestamp-correction branch updates the injected in-memory `Lpvx.b` value with server-minus-local epoch seconds, then issues one explicit additional refresh request. The full error/time filter, other refresh retry paths and offset holder lifetime/reset are still under investigation. These are Android package findings, not ChatJS support: ChatJS has no DPoP signer, native credential provider, authenticated transport, Date-header clock updater or token-refresh workflow.


## Android DPoP refresh correction classifier — source findings only — 2026-11-26

The Android refresh timestamp/error classifier requires the OAuth refresh request model, a response-exception status of 400/401/403, and the sent refresh `iat` to differ from response `Date` by more than the asymmetric source thresholds: request `iat` more than 30 seconds ahead, or response `Date` more than 300 seconds ahead. It then accepts HTTP 400 `ApiServiceError.c == invalid_grant`, or a match in raw internal fields `ApiServiceError.b`/`.c` for `refresh_token_reused`, `token_expired`, or `invalid_dpop_proof`. The eligible path updates the clock offset and retries once. The parser/constructor mapping is now confirmed: `.b` maps to nested JSON `type`, and `.c` maps to nested JSON `code`. Other refresh retry branches and the DPoP server-nonce transport/consumption/proof-binding lifecycle remain open. The generic Ktor parser retains parameterized `WWW-Authenticate` challenge fields (`Lwuc0` scheme plus name/value list) and token68 (`Lxuc0`) separately. The recovered provider selection matches only the scheme; the DPoP callback continuation does not capture/read the parameter list. The main JWS serializer has no nonce claim. Other DPoP server-nonce paths remain unverified. The sole `X-Nonce` header literal found is RevenueCat-specific. This is Android source analysis, not ChatJS capability: ChatJS still has no DPoP signer, native provider, refresh transport or authentication implementation.


## Android registered DPoPProofProvider and separate DEVICE_KEY proof — 2026-11-26

The main Ktor DPoP proof callback is now traced to a registered `DPoPProofProvider`: `Lkl40` is wrapped by `Lsvx` under `Ltvx.a`, invokes `Lke`, and `Lke` reads the P-256 KeyPair from `Lyt2`, applies `Lpvx.b` to the local epoch-second clock, and calls `Lyls0.s` with the request URL/token inputs. Its main DPoP JWT contains `htm`, `htu`, `iat`, `jti`, `ath`, with no nonce claim in the traced serializer.

The `Lyt2.b(String)` helper is a separate workflow: its only direct caller in the ten DEX files is `Lsk00.a`, which handles a `DEVICE_KEY` challenge described by `Lqk00` (`type`, `purpose`, `data`) and nested `Lpk00` (`challengeId`, `challenge`, `purpose`, `issuedAt`, `expiresAt`, `signature`). It signs the challenge string with the same P-256 key pair and returns public JWK/signature material separately. This is not the main DPoP JWT or evidence that its request proof carries the challenge as a nonce. Other nonce paths remain under investigation; no overall absence claim is made.


## Android DPoP signer outcomes and retry boundary — source findings — 2026-11-26

The Android proof provider invokes the DPoP signer once per `Lgmq0` result-coroutine invocation. `Lfq.a` consumes a success or signer failure: success forms the `DPoP` authorization value; failure maps the underlying platform signing exception and returns a credentials-acquisition failure. The recovered path does not contain a repeated signer call or retry loop.

Android declares a request attribute named `DPoPClockRetryAttempted`; correction: Ktor response coroutine `Lwp` writes it on the eligible `dpop_iat_out_of_range` path, after computing response Date minus local Instant and updating `Lpvx.b`. It puts the marker into request attributes, clones the request context preserving the marker, then calls `Ldk31.a`; `Lwp` blocks a second clock-correction replay and `Lxp.b` short-circuits access-token provider reacquisition. The prior no-writer statement was caused by an incomplete DEX decoder that omitted width-2 arithmetic opcodes. This is a request-level Ktor replay, distinct from the OAuth refresh Date correction. `RequestDPoPMetadata` and `OpenAI-Device-Key` observations are diagnostics/Sentry header filtering, not protocol behavior, and are not reproduced by ChatJS.


## Android Ktor `dpop_iat_out_of_range` and `token_expired` recovery — source findings — 2026-11-26

The Ktor response handler `Lwp` has a separate request-level `dpop_iat_out_of_range` path. For an eligible DPoP request it reads the failed response's HTTP `Date` header, parses epoch seconds, updates `Lpvx.b` with `Date - local Instant.epochSecond`, writes `DPoPClockRetryAttempted` into the request attributes (value `kotlin.Unit`), clones the request context preserving attributes, then calls the Ktor retry callback. `Lwp` blocks another clock replay when the marker is present, and `Lxp.b` prevents access-token provider reacquisition on the marked request. This is one guarded request replay, separate from the OAuth refresh Date correction in `Lxb8.e`.

The same response handler has a separate `token_expired` branch: it persists the rejected access token through `Lcd01.d`, then invokes `Lcd01.e`; the default interface method calls `b(true)`, which the credential-backed `Lgk8` adapter delegates to the `AuthRepository` renewal path `Ld7x.j` → `Lu5x.f`/`Ld7x.l`. The complete renewal wire schema and total replay ceiling are still under investigation.

Correction: earlier notes that the `DPoPClockRetryAttempted` attribute had no writer were wrong. A temporary DEX decoder omitted arithmetic opcode widths and misaligned later method PCs; corrected disassembly exposes the `Lwp` writer and retry callback. This is static Android source research only. ChatJS still has no authenticated transport, native secure signer, token refresh or DPoP runtime.


The same Ktor response coroutine has a separate `token_expired` branch: it calls `Lcd01.d(currentAccessToken)` to persist the rejected access token, then `Lcd01.e`, whose default implementation invokes `b(true)`; the credential-backed `Lgk8` adapter delegates to `AuthRepository` `Ld7x.j` and the `Lu5x.f`/`Ld7x.l` renewal path. This is source research only; complete wire schema and retry ceiling remain open.


## Android OAuth refresh request contract — source findings — 2026-11-26

The Android auth repository routes credential renewal through `Ld7x.p` → `Ljn8` → `AuthApiImpl` `Lxb8`. The API implementation uses `https://auth.openai.com/oauth/token`. `Lxb8.h` constructs `Lpyy0` with client ID from injected `Lyjq0.a` and the refresh-token String supplied by the repository coroutine. Generated serializer `Lnyy0` maps the body to JSON properties `clientId`, `refreshToken`, `grantType`; the grant type defaults to `refresh_token` and is encoded using default-aware serializer behavior.

The Ktor request builder `Lub8` serializes this body and adds optional `ChatGPT-Account-ID`, a separate `DPoP` proof header, and `oai-uit: True`. The DPoP proof callback uses the stored P-256 key and adjusted clock; its null method override resolves to `POST`, and it receives a null access-token-hash input. These are static Android client findings only. ChatJS does not yet issue this request, refresh credentials, sign DPoP proofs or authenticate. The successful `Llkq0` response schema and `Ly4b1.h` conversion to `Lvg8` are now traced; non-success failure mapping and the full token-expired replay ceiling remain open.


## Android OAuth refresh success response — source findings — 2026-11-26

The Android success DTO `Llkq0` has seven serialized properties: `accessToken` (String), `idToken` (String), `refreshToken` (String), `expiresIn` (Integer), `earliestRefreshAt` (Long), `tokenType` (String), and `scope` (String). Its generated serializer `Ljkq0` confirms exact names and declared types.

`Ljn8.a` unwraps the generic API result and passes successful `Llkq0` data to `Ly4b1.h` with the clock, credential binding and previous token record. `Ly4b1.h` validates credential-record identity, merges response token/timing/scope data with selected fallback values, and returns a rebuilt internal `Lvg8` access-token record wrapped in `Lavb1`. The repository does not expose the raw JSON DTO as its token value. Non-success response mapping and the full `token_expired` replay ceiling remain open. ChatJS still has no OAuth HTTP, token renewal or DPoP implementation.


The Android refresh coroutine `Lxb8.g` wraps the API result in `Ljb8`, retaining the underlying result, the sent refresh `iat`, and an optional parsed HTTP `Date` timestamp. API success (`Lz0p0`) carries `Llkq0` and converts through `Ljn8.a`/`Ly4b1.h` into `Lvg8`. A real Ktor HTTP response failure (`Ly0p0`) is handled separately: the client reads status, underlying `ApiServiceError` and response `Date`. Generic transport/serialization failure follows a separate `Lw0p0`/`Lu0p0` path without response Date, so it is not eligible for the Date-skew classifier. This distinction is static Android source research; complete error normalization and retry ceilings remain open and ChatJS does not implement token refresh.


## Android LoginAuth next-response schema and result boundary — source findings — 2026-11-27

The response to the signed `lookup_key_authentication` next-step POST is a `Lyl8` sealed union decoded by generated serializer dispatcher `Lam8.b`. Fifteen explicit `type` labels are mapped: `lookup_key_authentication`, `about_you`, `email_otp_verification`, `contact_verification`, `external_url`, `create_account_password`, `login_password`, `workspace`, `push_auth_verification`, `mfa_challenge`, `mfa_enroll`, `login_passkey`, `token_exchange`, `token_response`, and `error`; the dispatcher also has a final `Lmiy` fallback serializer branch. Do not infer that every `Lvl8` enum value has a separately supported response serializer.

Generated serializers checked for lookup-key, external URL and error variants confirm root fields `type`, `payload`, `errors`. For the lookup-key variant, payload `Levk0` has separate `errors` and `deviceKeyChallenge` fields. The latter is `Lqk00` `{type,purpose,data}`; nested `Lpk00` data fields are `challengeId:String`, `challenge:String`, `purpose:String`, `issuedAt:Long`, `expiresAt:Long`, `signature:String`. The root `errors` and payload `errors` are distinct objects, both typed `Lql8`.

The `Lql8` serializer names `isRecoverable` (nullable Boolean), `fieldErrors` (Map), `formErrors` (List), `metadata` (List). Metadata items use `Lml8` fields `code`, `type`, nullable `field`; the observed `Lsl8` field values are `password`, `confirm_password`, `code`, `birthday`, `username`, `email`, `country_code`, `phone`, `name`, `consent`, `recovery_key`, `unknown`. The exact error collection types are `fieldErrors: Map<Lsl8,List<String>>?`, `formErrors: List<String>?`, and `metadata: List<Lml8>?`; all four properties are optional and nullable. `Lyl8.a()` returns root `metadata`, repository `a.i` checks `account_deactivated`, and `Li8p0.n` processes metadata errors.

The generic request outcome distinguishes success `Lavb1` with typed `Lyl8` from `Luub1` with a `Throwable` passed to auth-specific classification. The coroutine path includes a Job cancellation check that throws `CancellationException`. This is static Android source research, not ChatJS runtime behavior; no Android code was executed and no ChatJS runtime code or tests were changed. Full details and remaining gaps are in `docs/ANDROID_CLIENT_PROTOCOL_FINDINGS.md`.

## Android LoginAuth email OTP and BodyIntegrityPlugin — source findings — 2026-11-27

The `email_otp_verification` response branch (`Lm260`) uses payload `Ll260`. Generated serializer `Lj260` exposes optional nullable `errors`, `emailVerificationMode`, and `loginMethods`. The mode is `Lfer0` with wire values `onboarding`, `post_onboarding_email_collection`, `password_reset`, `login_challenge`, `post_signup`, `post_registration`, `passwordless_login`, `passwordless_signup`, and `unknown`. `loginMethods` is `List<Lmnk0>`; the consumer casts each item to that interface, and four concrete implementers are present in the DEX: `Lcnk0`, `Lfnk0`, `Link0`, `Llnk0`. Their exact discriminator and member serializers remain under investigation; no partial OTP validator is exposed.

The Android first-party next request builder sets three separate Ktor attributes: `NoAuth`, `NoIntegrityCheck`, and `BodyIntegrityCheck`. The `BodyIntegrityPlugin` Ktor plugin wrapper and DI factory are present; its interceptor reads `BodyIntegrityCheck`, checks a configured URL predicate and calls an injected integrity provider, with a specific failure path when token generation fails. This does not yet prove the same Ktor client instance is used by the endpoint and DI-installed plugin, that the URL predicate admits this endpoint, or the final token-header/error behavior. ChatJS therefore still has no authenticated LoginAuth transport or first-party integrity implementation.


### Android package manifest evidence

The supplied Android 1.2026.321 package declares a broad set of Android permissions and application components, including optional camera/microphone/location/telephony hardware features and Health Connect permissions. These are package-level declarations, not ChatJS capability claims or permission grants. ChatJS does not assume Android APIs or personal-data access; host-dependent functionality requires explicit, source-backed optional adapters and user consent. See [Android manifest findings](https://github.com/codexclai/ChatJS/blob/main/docs/ANDROID_MANIFEST_FINDINGS.md).


## Android native HTTP transport status — 2026-11-29

The supplied Android client exposes a Valdi/Djinni HTTP manager boundary backed by JNI, but the concrete Android HTTP engine and complete streaming contract have not yet been established. ChatJS does not currently implement this transport. See [the native HTTP manager trace](docs/ANDROID_NATIVE_HTTP_MANAGER_TRACE.md) for verified DEX/native symbols, request DTO evidence, unresolved callback/backpressure/cancellation semantics, and the implementation boundary.


## Android Valdi HTTP transport evidence

The Android app-level transport behind ordinary `NativeHTTPClient`, the Valdi `NativeStreamingHTTPClient` module, and the separate `HTTPRequestManager` streaming handle is Java `HttpURLConnection`. Ordinary requests use 30-second connect/read timeouts and disable redirects; the NativeStreamingHTTPClient module uploads a complete byte array and streams response chunks; the separate manager streaming handle exposes byte-credit download demand and upload credit. The runtime injects an `Luhs` HTTPRequestManager router for `http://` and `https://` via native `NativeBridge.setRuntimeManagerRequestManager`. See [the detailed Android native HTTP manager trace](docs/ANDROID_NATIVE_HTTP_MANAGER_TRACE.md). The C++ factory internals, upload writer/re-credit path, `onUploadStopped`, terminal/cancellation races and platform URLConnection internals remain unresolved. A private ordinary-request Node.js adapter now exists at src/chatgpt/android-http-transport.cjs with local tests, but it is not exported or wired into authentication/session/conversation flows; neither Android streaming interface is implemented. See docs/ANDROID_ORDINARY_HTTP_TRANSPORT.md.
