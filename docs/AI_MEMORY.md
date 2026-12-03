# ChatJS AI Memory

**Read first in every ChatJS chat.** Live GitHub `main` and committed `/docs` records are the durable project memory.

## Source of truth

1. Live GitHub `main`: authoritative code and history.
2. `docs/project-state.json`: structured state; `PROJECT_STATE.md` is generated.
3. `/docs`: project direction, requirements, technical references, decisions, tasks, experiments, risks, and handoffs.
4. The owner's latest explicit direction and current conversation.
5. **ChatJS Project → Sources is the normal and primary location** for supplied client packages. The personal Library is outside the normal workflow: do not depend on it or treat it as a primary or routine source. Access it only for a concrete task when particular material is genuinely useful, necessary, and actually accessible. Any material used there for ChatJS must be inside a folder named `ChatJS Project`, containing only authentic, necessary source material or useful original findings.
6. Verified package content and source code take precedence over assumptions in old assistant messages.

## Product identity and goal

ChatJS is one conventional, general-purpose Node.js client module that brings together the actual client-side capabilities and workflows of **ChatGPT mobile, ChatGPT desktop, and Codex CLI** under the single package name and API, **ChatJS**. These are three source/client families consolidated into one Node.js module—not three separate packages and not three runtime products that consumers must install or launch independently.

The aim is to adapt their real client-side behavior into Node.js: ChatGPT mobile and desktop sessions/conversations and their Work surfaces, plus the Codex CLI's ChatGPT-backed coding-client workflows and local coding-agent capabilities. ChatJS itself implements those workflows in Node.js using verified first-party behavior. It must not require users to install or spawn the separate Codex CLI executable, run a Codex app-server, or embed the app-server as a dependency. The Codex source archive is essential reference material for implementing its in-scope client behavior, not a substitute runtime.

Keep the actual product boundaries accurate: Android ChatGPT Work is the cloud execution surface; Windows ChatGPT desktop Work is the local execution surface; Codex CLI is a distinct terminal-oriented coding client/capability family. Consolidating them in ChatJS does not mean treating these three experiences as identical or merging their different protocols into one guessed transport. Expose them through one coherent Node.js API while retaining the source-specific session, protocol, security, and execution semantics.

ChatJS is a normal reusable Node.js library—not a replacement ChatGPT app, server, framework, daemon, generalized multi-AI-provider SDK, or unrelated automation platform. ChatGPT remains the only AI service/product target. Optional host adapters are only for genuine host facilities that are not universal (such as filesystem/process/browser/desktop integration), not alternative AI providers.

The goal is to adapt the real client-side implementation to Node.js—not merely imitate visible feature names, not build a superficial clone, and not recreate ChatGPT's server. Use the actual supplied application package contents as the technical basis: client code, compiled modules, request/response construction, payload schemas, serialization, transport, connection handling, authentication/session flows, local persistence, tools, and other shipped client components. A detail absent from public developer documentation must not be rejected or dismissed when it is evidenced by the supplied official client code. The client code is the implementation reference.

The target is the real consumer ChatGPT product and its legitimate account/service behavior, not OpenAI Platform APIs, API keys, or a substitute model provider. Do not represent any feature as implemented until its Node.js behavior is actually built and verified. Never fake generated output.

ChatJS must remain general-purpose: usable by different Node.js applications, operating systems, hosts, devices, and deployment environments. Do not assume it is itself a phone/desktop app or that any particular camera, microphone, screen, browser, or OS facility is present. Expose host-dependent capabilities through optional integrations/adapters so consumers can use the module without those facilities.

## Product execution and session modes — owner direction, 2026-11-24

- ChatJS independently implements the actual ChatGPT mobile/desktop client communication and the Codex CLI client capability family in one Node.js module. Do not spawn or require the separate Codex CLI executable, a standalone Codex app-server, or an embedded app-server runtime. The pinned Codex source snapshot is an implementation reference for native Node.js behavior, not a runtime dependency. See CODEX_SOURCE_FINDINGS.md.
- Windows ChatGPT desktop Work is the local execution surface; Android ChatGPT Work is the cloud execution surface; Codex CLI is a distinct terminal-oriented coding-client capability family. Keep all three client flows and their protocols distinct while consolidating their usable APIs in ChatJS. Do not mistake the packaged Windows coding-agent app-server path for all Windows Work behavior.
- Accountless ChatGPT means the genuine logged-out guest session, separate from an authenticated account and from Temporary Chat while signed in. Android 1.2026.321 now has method-level evidence for its Unauthenticated/AnonymousSession/LoggedInSession state enum, serialized session metadata, SessionManager startup/logout/refresh paths, and sessions/guest-* storage/retirement cleanup. The observed /backend-anon/f/conversation* constants are consumed by LocationCookieInitializer during locationPermissionCookieSettings processing; they are not proven guest composer routes. The post-logout Lau31.F → Lau31.E method trace currently reconciles local auth/session state through Lv2f0/Lvv31 and shows no HTTP create request in those coroutine bodies. Lxzp0 builds local sessions/guest-* paths from two opaque strings and a hyphen, without proving UUID generation or server origin. AnonymousSessionLoading is a Compose method whose caller/callback has not been linked to SessionManager. The "Continue as Guest" phrase belongs to the Shop plugin UI model Li230, not ChatGPT. The client does configure backend-api and backend-anon global roots (Lvwo0/Lp6t) and an Lr10 local descriptor labelled anonymous-session, but this is not proof of a server-issued guest token or create request. The Lr10 descriptor is consumed by QrLoginApi; its observed /backend-api/qr-code/details and /backend-api/qr-code/action routes are QR sign-in/review operations, not guest conversation routes. The initial RootViewModel sequence first tries install-referrer AccountSelector login (Los8.f → LoginGraphManager) and then calls the distinct Lgs31.b → Lau31.G anonymous fallback; Los8.f is not guest creation. Lau31.G acquires Lmgo0 coroutine mutex, runs Llzx.n/Lwk8 local session/model/feature evaluation, then enters Lau31.E. Lpb11/Lq5d1/Ldrk0 and Lau31/Lsk8/Lcn8/Lvv31 identify coordinator, user-scope, logout cleanup, AuthRepository/AuthStorage and local DataStore dependencies; inspected methods are local state/credential/cleanup logic, not HTTP. Important correction: Lau31.h/Lof70 is Statsig/experimentation (Lmx71/Lbu70), not auth/session; Lau31.F's Lof70.G is a feature evaluation. Lis31's unauthenticated refresh calls Lau31.u on a local snapshot and performs state transition, not HTTP. Separate Lau31.n/Ldt31/Lsk8/Ld7x AuthSession/SessionLogin path is credential-backed DPoP/token refresh, not established guest creation. The guest network request remains untraced. The actual guest create/refresh request and composer send schemas remain open; see ANDROID_CLIENT_PROTOCOL_FINDINGS.md.
- Windows desktop guest Work is unverified. Do not infer it from a generic anonymous browser-transport marker.
- The current runtime now includes a generic bounded/cancellable SSE parser with CommonJS/ESM/TypeScript coverage. It does not perform network requests, authenticate, or decode product-specific ChatGPT events. No ChatGPT session, conversation, or Work connection is implemented.

## Accepted product-quality target

The owner requires ChatJS to pursue comprehensive all-in-one functionality, maximum practical production quality, broad portability, dynamic capability/protocol adaptation, extensive safe customization and control, and a user-friendly API. docs/PRODUCT_STANDARD.md is the normative, detailed requirement and acceptance gate. This target does not claim present implementation or guarantee every feature on every host forever. Maintain a capability registry and compatibility evidence as implementation develops; never bypass account authorization, entitlements, first-party security, rate limits or cooldowns; preserve zero telemetry and no unsolicited network activity. The current runtime remains foundation-only.

## Current Project Sources — verified 2026-11-24

- Android: `ChatGPT-Android.xapk`, 123,574,190 bytes. This is an app bundle containing the base APK and required splits, not one standalone APK. ZIP integrity passed; SHA-256 matched the download provider's published hash `22923301cf5fdd01adb0334fcb98c1af9b6395cb1177926ee7b4c28295fb973d`. The provider hash match is not an independent malware scan or signing-certificate verification.
- Windows: `ChatGPT-Windows.msix.part001` (400,000,000 bytes) and `ChatGPT-Windows.msix.part002` (396,523,063 bytes). These sequential chunks reconstruct one official x64 installer; neither chunk is independently installable. Reassembly was verified byte-for-byte against the original: 796,523,063 bytes, SHA-256 `561f0b0c6edc4dbf5f00f33b86e0786ea59a0ff926759813b26770a0e8c4d963`.
- Codex: CodexCLI.zip, an official openai/codex source snapshot pinned to commit 50aeac27d825007a0ac6bd846087ed4e7095bdb3, 28,071,441 bytes, SHA-256 1ff13fc6e312171f487b0e0f88de302c27c72c9ac20f6bd54325fdee343d66eb. Uploaded to Project Sources. It is protocol/behavior evidence only, not a ChatJS CLI or app-server dependency; see CODEX_SOURCE_FINDINGS.md.
- The temporary remote download workspace for the Android and Windows pieces was deleted after verifying their three Project Sources files. CodexCLI.zip was added subsequently as a separate official source snapshot. Retrieve source packages from Project Sources when needed; do not expect remote working copies.
- Current package inspection (2026-11-24): ChatGPT-Android.xapk is version 1.2026.321 (version code 2632129); its base APK has 5,080 entries, ten DEX files and 111 Valdi modules. The source SHA-256 and ZIP CRC are verified. A partial DEX method scan observed a native internal-package-only Google Play Integrity exchange, a 256-byte random nonce, an app-private UUID.randomUUID device_id, a device-verification cookie and an X-Sentinel-Payload bot_token header. Public-build availability remains unresolved; see ANDROID_CLIENT_PROTOCOL_FINDINGS.md. This is not complete decompilation or a working ChatJS integration.

## Persistent ChatJS browser profile

The persistent browser profile named **ChatJS** is the sole default reusable profile for all ChatJS browser work. It already has the owner's Google and ChatGPT sessions authenticated. Always use it for browser-based ChatJS tasks.

Use a separate browser session only when genuinely required for temporary or disposable work. Keep it temporary; never save it as another reusable profile or replace ChatJS with it.

Never sign out of Google or ChatGPT in the ChatJS profile. Never clear its cookies, site data, local storage, or saved sessions; never reset, delete, replace, or recreate it. Avoid actions that could invalidate either login. Preserve the authenticated session and save profile changes. Do not expose credentials, cookies, tokens, or private account/session data. Normal permissions, entitlements, and first-party security checks still apply.

## Historical extracted-payload research — verified 2026-11-20

### Android

Historical extraction archive: `/ChatJS-Archives/ChatJS-Android.zip` (59,454,036 bytes at the 2026-11-20 verification). This is retained as historical research context, not a normal source dependency. Do not access it unless a specific task genuinely needs that material and it is available.

The archive contains 4,989 ZIP entries: all 4,987 extracted APK payload entries plus a README and structured JSON inventory. The APK payload entries total 106,501,945 uncompressed bytes. The inventory includes ten compiled DEX files and 121 compiled Valdi modules. ZIP CRC testing found no corrupt member. The original APK container is not nested in this archive.

This is the full extracted APK payload tree, not the earlier metadata-only dossier. It contains compiled client implementation material and resources. A first-pass Zstandard-decompressed Valdi module scan is recorded in `ANDROID_CLIENT_PROTOCOL_FINDINGS.md`; it identifies real account/session, bearer transport, chat-requirements, conversation/streaming, upload, history, image-gallery, and Library components/request paths. Full method-level reconstruction and behavior tracing remain incomplete.

### Windows

Historical note from 2026-11-20: `/ChatJS-Archives/ChatJS-Windows.zip` was a 418,238-byte metadata/reference ZIP with seven entries, not the full extracted desktop application payload. This is not a current source dependency.

A preceding conversation recorded a larger remote Windows extraction, but its transfer was incomplete and it was not independently reverified. Do not rely on or claim access to that remote archive.

### Sources and repository retention

The current installer files are held in ChatJS Project → Sources, not public Git. Do not commit official APK/MSIX files, extracted third-party application payloads, credentials, or account/session material to the repository. Keep independently authored findings, code, tests, and technical decisions in Git.

## Product and engineering constraints

- Node.js only; maintain ESM, CommonJS, and accurate TypeScript.
- Implement the actual ChatGPT client-side behavior evidenced by the supplied application packages. Do not substitute OpenAI Platform APIs, API keys, a different inference provider, or invented responses for the target ChatGPT experience.
- Reproduce the relevant legitimate client request/response, connection, authentication/session, serialization, and transport behavior from the package evidence. Do not call an interface nonexistent or out of scope solely because public API docs do not describe it.
- Do not bypass user authentication, account authorization, entitlements, access controls, or security mechanisms. Runtime authentication must be user-authorized and credentials/session material protected; never hardcode, log, or commit secrets.
- Do not assume access to account data or an app feature merely because code exists; implement and test the actual flow before making claims.
- No telemetry, analytics, tracking, ads, profiling, hidden collection, crash uploads, phone-home, background reporting, remote diagnostics, or telemetry dependencies.
- No unsolicited network requests or automatic content uploads. Network activity must be part of an explicit ChatJS operation and limited to its intended function.
- No fake/canned/predefined/hardcoded/demo/placeholder/no-op production behavior. Test fixtures/mocks are tests-only.
- No filler, bloat, unrelated features, pointless abstractions, or unjustified dependencies.
- Every capability evidenced by the supplied first-party clients remains eligible for coverage. Feature-domain labels do not restrict scope; actual client/source support, legitimate service behavior, host capabilities, authorization, entitlements, privacy, and security determine implementation.
- Host/device features are optional; do not make the core assume camera, microphone, screen, or a specific permission model.
- Main only. Never create, delete, rename, switch, or publish another branch or worktree. Never force-push. Do not configure branch protection, rulesets, or repository topics.

## Required reading every chat

1. `AI_MEMORY.md`, `CONTINUATION.md`.
2. `PROJECT_STATE.md`, `project-state.json`, `TODO.md`, `SESSION_LOG.md`.
3. `DECISIONS.md`, `KNOWLEDGE_BASE.md`, `EXPERIMENTS.md`, `OPEN_QUESTIONS.md`.
4. `CAPABILITY_MATRIX.md`, `CHATGPT_CAPABILITY_INVENTORY.md`, `ANDROID_CLIENT_PROTOCOL_FINDINGS.md`, `REFERENCE_APK.md`, `REFERENCE_DESKTOP.md`, CODEX_SOURCE_FINDINGS.md`.
5. `ROADMAP.md`, `ARCHITECTURE.md`, `PRODUCT_STANDARD.md`, `WORKFLOW.md`, root `ChatJS.md`.
6. Inspect live `main`, complete branch list, recent commits/tree, issues/PRs, and CI.

## Canonical records

| Information | File |
| --- | --- |
| Memory/continuity | `AI_MEMORY.md` / `CONTINUATION.md` |
| State/tasks/history | `project-state.json` / `PROJECT_STATE.md` / `TODO.md` / `SESSION_LOG.md` |
| Decisions/research | `DECISIONS.md` / `KNOWLEDGE_BASE.md` |
| Experiments/unknowns | `EXPERIMENTS.md` / `OPEN_QUESTIONS.md` |
| Capabilities | `CAPABILITY_MATRIX.md` / `CHATGPT_CAPABILITY_INVENTORY.md` |
| Package/protocol findings | `REFERENCE_APK.md` / `ANDROID_CLIENT_PROTOCOL_FINDINGS.md` / `REFERENCE_DESKTOP.md` |
| Architecture/workflow | `ARCHITECTURE.md` / `PRODUCT_STANDARD.md` / `WORKFLOW.md` / `ROADMAP.md` |
| Public API | Root `ChatJS.md` |
| Project operating instructions | `CHATGPT_PROJECT_INSTRUCTIONS.md` |

## Evidence and documentation

Use Verified, Observed, Inferred, Planned, Blocked, or Out of scope. Preserve archive paths/names/sizes, verification, sources/dates, and actual limitations. Distinguish extracted code from completed analysis, and intended compatibility from tested Node.js behavior.

Record meaningful requirements, decisions, research, actions/files, tests/CI, failures, limits, risks, blockers, and handoffs during the same session. Correct affected references, preserve chronology, and leave no durable knowledge only in chat. Never imply invisible monitoring.

## End of session

Complete a coherent work unit. Update `project-state.json` and regenerate `PROJECT_STATE.md`; update `TODO`, `SESSION_LOG`, and affected docs. Run `npm run check`, build/inspect `ChatJS.tar.gz`, verify CI where possible, inspect the final tree and branch list, and commit on `main`. Record actual results, blockers, and next actions. Never claim unverified behavior.

### Further Android integrity trace — 2026-11-24

The internal native Android path's second Standard Integrity request hash is canonical JSON in account_id/conversation_id/device_id/parent_message_id order, with string escaping, UTF-8, SHA-256 and lowercase hexadecimal. It uses Google Play Standard Integrity prepare/warm-up and request-express-token operations with 30-second waits and one observed provider-invalid refresh/retry path. The first token is bound to a 256-byte SecureRandom URL-safe/no-wrap Base64 nonce; the cookie exchange validates _playintegrity, Secure, expiry, trusted domain and backend endpoint path. Origin restrictions, no-redirect HTTP, 30-second network timeouts, 256 KiB body cap and task cancellation are documented. Public app availability remains unproven due the internal package guard. See ANDROID_CLIENT_PROTOCOL_FINDINGS.md.

### Integrity SDK cooldown and retry evidence — 2026-11-24

The Android integrity SDK uses a 300-second local TOO_MANY_REQUESTS cooldown and exposes remaining milliseconds when active. Its candidate retry status list is -19, -18, -12, 0, -100, -8 and -9, but the helper also checks a feature/configuration gate and other branches are not fully reconstructed. A named DeviceRateLimits store reads, expires, filters and records rate-limit entries; exact scope/schema and relation to the cooldown marker remain open. SDK retry counters and Play Services/Store metadata are instrumentation: never port/export them as telemetry. See ANDROID_CLIENT_PROTOCOL_FINDINGS.md.


- Android guest-welcome evidence (2026-11-24): Lnlh1 is the serializer for Lplh1, which carries guestCtaCopy/CTA flags; WelcomeLanguageEnrollment reads it through local PreferenceStore Lzlh1 (global_ namespace); Lvlh1 records anonymous_welcome; Lxr10 maps the copy/flags into welcome/composer UI state under Statsig gates, including skip. The welcome CTA action-29 path is now traced through Lgs10/Ltu10/Lqik0 to Lnik0 login-child coordination. That flow reads the current Lks31 wrapper via Llzx.t and processes Lir31 login-flow events through Lau31.i/Lxs31 under the Lmgo0 mutex, using local state reconciliation. This does not prove it invokes the separate Lgs31.b → Lau31.G initial guest fallback or creates a guest session. Preference population and guest HTTP create/refresh/composer routes remain unknown. Do not port Android instrumentation as ChatJS telemetry.


- Additional Android guest-start path (2026-11-24): Lej6.invoke creates La991; the La991.G(Louf0) event handler checks Lw891.a and Lcq41.e, then runs Lmuz0 branch 9 → Lgs31.b → Lau31.G. This is a second event-gated caller of local SessionManager startup, not yet tied to welcome CTA action-29. Its ChatgptClientMarkerUserSessionBootstrapRequestType marker is instrumentation and must not be ported as telemetry. No guest HTTP create/refresh or composer protocol is established.


- Correction to the 2026-11-24 guest-start event trace: La991.G handles W891.a by forwarding current Lw4h0 state through Lcq41.e and returning; it is **Lt891** that dispatches Lmuz0 label 9 → Lgs31.b → Lau31.G. Candidate Lt891 producers are Lq20.invoke (payload 5) and Ldo1.invoke selector case 18 (payload 6, null-Lh70 branch) through generic Function1 callbacks. The latter is hosted by Lp1w/Le2w.e ConversationSidebar UI; the former is in Lq20 WebView callbacks. Callback targets into the La991 instance are not proven. Do not conflate W891 with guest startup or either candidate UI with an established runtime trigger. This remains local state transition evidence, not HTTP guest creation.


- Android guest-start callback research (2026-11-25): `Lq20.invoke` forwards `Lt891(5)` through a generic `Function1` supplied by `Llal1.h` callers or the WebView-host `Lej10.c`/`Ljpc.invoke` path. `Ldo1.invoke` selector case 18 forwards `Lt891(6)` through `Lp1w` → `Le2w.e` → `Le2w.j` and parent `Le2w.c` ConversationSidebar inputs. Their callback implementations and payload meanings remain unknown. No direct method-id or method-handle reference to `La991.G` exists outside its definition in the ten DEX files; this does not exclude dynamic behavior. Keep the event paths unconnected to the coordinator and welcome CTA until proven.


- Android callback evidence correction (2026-11-25): `La991` extends `Lv6a`; `Lv6a.H(Louf0)` dispatches virtually to `G(Louf0)`, so a generic callback can reach `La991.G` if it captures that receiver. `Le6` implements this bridge but is observed under Composer / FreeThinkingGaugeNuxHost, not statically connected to the WebView or ConversationSidebar event callbacks. Their actual receiver bindings remain unknown. No guest HTTP create/refresh or composer send protocol is identified.

- Android welcome preference writer (2026-11-25): `Le7f1` defines local `welcome_language_opportunity` key (Lap6/Lxlh1 serializer), default `Lylh1(null,false,null)`. `Lvlh1.c` → `Ltl30` reads the key, evaluates Statsig-derived `Lplh1`, collects local locale/app/user-install context, builds `Lcmh1`, and updates `Lylh1` through `Lzyv0.m` / `Lhi41` branch19 / `Lylh1.a`. The `Lnlh1` presentation model and `guestCtaCopy` source are not proven to flow through this path. Later account/profile repository operations in the coroutine are not identified as welcome fetches. No guest session or composer endpoint is established; `anonymous_welcome` remains excluded instrumentation.

- Android welcome Statsig keys (2026-11-25): Lfs10 declares welcome, welcome_skip_available, welcome_button_copy, welcome_language_presentation, welcome_language_suggested_tags, welcome_language_configuration_version, welcome_disclosure_use_combined_disclosures, welcome_disclosure_use_alternative_subtitle, welcome_disclosure_hide_subtitle, welcome_disclosure_shorten_accuracy_disclosure, and welcome_disclosure_guest_cta_copy. Lxr10.h(Lof70) builds Lplh1; Lnlh1 is its serializer. Ltl30 embeds Lplh1 in Lcmh1 and writes it inside Lylh1. Lmx71 is the app-facing StatsigManager and wraps Lix71/Lzw71 SDK cache/evaluation state; Llmt0 is a separate SharedPreferences override/default store. Remote Statsig fetch/cache expiry/offline precedence remain unknown. Statsig telemetry/exposures must not be ported.

- Android conversation guest-start path (2026-11-25): `Ljqk0` conversation coordinator receives `Lks31` AuthSession and `Lgs31` guest SessionManager (`Q1`/`R1`). In `G(Louf0)`, a guarded `Lkmk0` event launches `Lps30` coroutine label 16. Packed-switch key 16 is confirmed to target the branch logging MessageStreamingService's no-messages/all-unsupported condition, constructing/emitting `MessageNotFoundException` on `Ljl90`, then invoking `Lgs31.b` with `Lkmk0`-derived `Llnp0` reason and `Lhr31` details. This is local conversation-level session startup/recovery; guest HTTP create/refresh and successful remote session creation are not proven. Keep separate from welcome CTA and La991/Lt891 event paths.

- Android Statsig initialize trace (2026-11-25): `Lyx71` maps Initialize to `https://featureassets.org/v1/i`; `log_event` maps to `https://prodregistryv2.org/v1/e`. `Lzy71.g` POSTs `user`, `statsigMetadata`, `sinceTime`, `hash`, `previousDerivedFields`, `full_checksum`; response `PersistedInitializeResponse` becomes evaluated gate/config/layer maps. `Lz381` restores `ondiskvaluecache`, optional per-user `Statsig.CACHE_BY_USER`, `LOCAL_OVERRIDES`, and `STICKY_DEVICE_EXPERIMENTS`. `statsig.network_fallback` is separate, with seven-day expiry/max ten previous fallback URLs (not response cache TTL). Effective response-cache age/offline precedence remain unknown. `log_event`, exposures and offline event queue are telemetry; do not port. RevenueCat remote-config models are unrelated.
- Android conversation callback binding (2026-11-25): `Ljqk0` extends `Lgqk0` (`Lv6a` base). `Lxjk1.f` captures the supplied `Lgqk0` receiver in `Llu2`; `Llu2.invoke` maps via `Lhkk1.t` then invokes virtual `Lv6a.G` on the same receiver. If the receiver is a `Ljqk0`, this reaches that instance's `G`. Its guarded `Lkmk0` branch calls local `Lgs31.b` after a MessageNotFoundException for no messages/all unsupported. This is local recovery only; Lkmk0 semantics and HTTP guest creation remain unknown.

- Android authenticated conversation protocol findings (2026-11-25): the supplied 1.2026.321 XAPK's 111 Valdi modules include `chatgpt_services/src/generated/ChatGPTConversationApiClient.js`, `ChatGPTDirectResponseClient.js`, direct streaming worker/client/processor/protocol/contracts/event decoder, `ChatGPTFileUploadService.js`, and `ChatGPTConversationHistoryClient.js`. Observed routes include `/backend-api/models`, `/backend-api/sentinel/chat-requirements`, `/backend-api/f/conversation`, `/backend-api/conversation`, file/process/Estuary upload paths, conversations, pins and download. Direct client context includes active account/access token/account ID; headers include bearer Authorization and ChatGPT-Account-Id. Requirements-integrity and device-integrity are separate provider roles; a missing required device provider causes an explicit failure. Never fake or bypass either first-party integrity result. The stream pipeline uses packaged SSE/StreamingHTTP clients and includes `resume_conversation_token`, `x-conduit-token`, `/resume`, offset and handoff contracts. This is static symbol/string evidence, not complete request body/event schema or live behavior. `oai-telemetry` is present in strings but excluded from ChatJS.
- Android guest boundary correction (2026-11-25): all 111 decompressed Valdi modules were searched for `/backend-anon`; none contained that route string. The concrete direct sender found is explicitly authenticated/account-oriented. This does not prove guest service absence elsewhere; guest create/refresh and guest composer prepare/send remain unknown. Keep DEX LocationCookieInitializer paths separate from the direct sender.
- Windows MSIX/ASAR first-pass source trace (2026-11-25): the two supplied Windows pieces reconstruct to 796,523,063 bytes, SHA-256 `561f0b0c6edc4dbf5f00f33b86e0786ea59a0ff926759813b26770a0e8c4d963`, ZIP CRC clean. Appx identity `OpenAI.Codex` v`26.1117.4957.0` displays as ChatGPT; ASAR internal package is `openai-codex-electron` v`26.1117.41037`. Static code shows a local stdio host spawning bundled `codex.exe` for a thread/turn app-server RPC engine, plus a separate restricted ChatGPT/OpenAI auth-fetch bridge with `wham` and Estuary path families. Do not add this subprocess/app-server as a ChatJS dependency. The source path is not yet proven to cover every user-visible Windows Work feature; Windows local and Android cloud Work remain separate.

- Android authenticated conversation deeper static pass (2026-11-25): extracted `assets/chatgpt_services.valdimodule` from the supplied XAPK base APK and decompressed its Zstandard frame. DirectResponseClient string region contains conversation/message/context keys (`conversation_id`, `parent_message_id`, `conversation_mode`, `primary_assistant`, history/training mode, author/user/text/content_type/parts/multimodal_text, metadata, model-written DIL, skills overrides, stream, timezone offset, file/image asset references). Both `/backend-api/f/conversation` and `/backend-api/conversation` constants and POST/JSON serialization are present, but exact route selection, nesting, requiredness and serializer order remain unknown. Generated decoder names cover ModelCatalog and ChatRequirements, with primitive validation strings and known keys; the event decoder identifies delta operations, entity references, reasoning/DIL state, `resume_conversation_token`, `stream_handoff`, `resume_sse_endpoint`, `x-conduit-token`, and offsets. Upload strings include reservation/process metadata, Azure block-blob PUT headers, trusted destination suffixes (.blob.core.windows.net, .blob.storage.azure.net, .amazonaws.com, .oaiusercontent.com), Estuary routes, and named max-count/file/total-size constants whose numeric values remain unknown. This is compiled string/symbol evidence, not bytecode decompilation or a complete schema; no runtime feature changed.

## Owner clarification — unified package identity (2026-11-25)

Permanent clarification: ChatJS is one standard Node.js client module bringing together the actual client-side capabilities of ChatGPT mobile, ChatGPT desktop and Codex CLI into a single package/API. Codex CLI is not merely out of scope or just a reference: its client workflows are part of the target to implement inside ChatJS. However, the separate codex executable and app-server must not be runtime prerequisites. The Codex source archive is the implementation reference for reproducing those behaviors natively in Node.js. ChatGPT is the only AI service target; do not build a generalized multi-provider AI framework. Preserve distinct Android cloud Work, Windows local Work and Codex CLI paths under one cohesive package. Host adapters are only for real host-specific facilities. See PRODUCT_STANDARD.md, ARCHITECTURE.md, CODEX_SOURCE_FINDINGS.md, and CAPABILITY_MATRIX.md.

## AI-service and host-adapter boundary — permanent clarification

ChatGPT is the one and only AI service target. Do not design a generalized provider/plugin architecture for alternate AI models or services, and do not expose AI-provider selection. ChatGPT mobile, ChatGPT desktop and Codex CLI are client/source capability families, not separate AI providers. Optional adapters exist only to supply real host facilities (filesystem, process, browser, secure storage, platform integrity, and comparable OS-specific mechanisms) where the consuming Node.js host supports them. Preserve actual first-party integrity interface terminology when documenting source code, but do not turn it into an alternate AI-service abstraction.

## Codex CLI source findings — 2026-11-25

The pinned official Codex snapshot `50aeac27d825007a0ac6bd846087ed4e7095bdb3` now has a deeper source map in `CODEX_SOURCE_FINDINGS.md`. It establishes a ChatGPT Codex Responses client at `https://chatgpt.com/backend-api/codex/responses`, POST JSON/SSE and a distinct WebSocket path; typed request fields and conditional session/thread/request/subagent headers; managed ChatGPT OAuth bearer/account handling with guarded refresh; typed Responses stream lifecycle/error events; and the CLI `--json` thread/turn/item event contract. The CLI's local `exec` path starts an in-process app-server and is not to be copied as ChatJS runtime architecture. Codex capabilities are in scope, but the CLI/app-server binaries are not runtime dependencies. This is source research only: no ChatJS Codex transport/auth/task engine or real account test exists. Upstream analytics/telemetry is excluded. Keep Codex auth distinct from ChatGPT accountless guest mode.

## Codex local tool/runtime source map — 2026-11-25

The pinned Codex source also reveals the local coding tool system: interactive `exec_command` + `write_stdin` terminal sessions, separate one-shot execution (observed 10-second default timeout and no resume), path-URI workdir and executor selection, feature-gated TTY, command policy states (skip/needs approval/fresh human approval/forbidden), sandbox and session-scoped approval keys, a verified `apply_patch` interception path, and separate MCP server/tool dispatch. See the 2026-11-25 local execution section of `CODEX_SOURCE_FINDINGS.md`. This is static source research only. ChatJS has none of these Codex local engines implemented; they must be native Node.js components with optional real host adapters, explicit approvals and sandbox enforcement. Keep Codex's local coding engine separate from Windows ChatGPT Work Local and Android Work Cloud.

## Codex network/permission/tool-search/multi-agent source map — 2026-11-25

The pinned Codex source additionally maps:
- command-scoped outbound network approvals attributed to the active execution/environment; once/session/deny outcomes; per-host serialized prompts and fail-closed ambiguous attribution; executor-local proxy capability checks and gated credential masking;
- `request_permissions` for normalized, selected-executor-aware filesystem grants submitted for user approval;
- lazy local BM25 discovery over deferred tool definitions, with per-step Code Mode/router filtering;
- configuration/feature-gated MultiAgentV2 child-thread collaboration: spawn, queue-only send, trigger-turn followup, mailbox/steering wait, list and interrupt.

See the latest dated additions to `CODEX_SOURCE_FINDINGS.md`, `CHATGPT_CAPABILITY_INVENTORY.md` and `OPEN_QUESTIONS.md`. These are source observations only; no ChatJS implementation exists. Command egress approval is not the ChatGPT backend transport; a permission request is not an automatic grant; tool search is local over registered source definitions (not a plugin marketplace); multi-agent V2 requires actual source feature/config support. All upstream telemetry/analytics is excluded.

## Codex turn controls, user interaction and extension surface — 2026-11-25

Further pinned source observations in `CODEX_SOURCE_FINDINGS.md`: `update_plan`/Plan-mode rules, `clock.curr_time` from a local injected time provider, context budget reporting, `wait_for_environment` for a real selected starting environment, blocking and async user-input/status-message tools, separate MCP resource list/templates/read, current-thread dynamic tool callbacks, and catalog-validated plugin/connector installation via explicit MCP elicitation consent plus install verification. These are planned native ChatJS capabilities only. A Node.js module without a host UI cannot claim it displayed/collected user input; a missing interaction adapter must be reported. Catalog items are not automatically supported or approved; determine implementation from the full source-backed capability scope, actual host support and explicit user consent. No analytics/telemetry is ported.

## Android QuickJS bytecode disassembly path — 2026-11-25

The public pinned Valdi QuickJS source contains `js_dump_function_bytecode`, which decodes opcodes using function metadata and its constant pool. `DUMP_BYTECODE` is called in the compilation path; `DUMP_READ_OBJECT` traces serialized bytes while reading. A temporary analysis-only patch to `JS_ReadFunctionTag` can call the disassembler after the constant pool has been loaded, allowing serialized Android module functions to be decoded without executing them. The Android arm64 split contains stripped `libopenai_xplat_export.so` (8,817,776 bytes) with QuickJS/Valdi runtime class strings, but no useful exported reader/dump symbol. No tool was built or run: full pinned source tree and matching build options are still missing. See the latest section of `ANDROID_CLIENT_PROTOCOL_FINDINGS.md`. Do not add third-party QuickJS to ChatJS production runtime for convenience.

## Codex Responses WebSocket v2 source map — 2026-11-25

The pinned Codex source now provides a deeper WebSocket trace in CODEX_SOURCE_FINDINGS.md: eligibility requires provider capability and session state; handshake uses OpenAI-Beta: responses_websockets=2026-02-06 plus session/thread/request IDs, optional routing and integrity headers; connection and routing affinity are turn-scoped; the wire request is tagged response.create; previous_response_id and input delta are used only after strict property/history checks; optional generate:false prewarm can be reused by the first generation; flow uses 1 MiB fragmentation/read-ahead and bounded event channel; interrupts require response-specific acknowledgements; HTTP 426 and selected retry errors switch a session to HTTPS. Special unbounded connection retries are feature-gated and tightly scoped. All this remains source research only; no ChatJS WebSocket client is implemented. Consumer-controlled prewarm must remain explicit and network-free by default.

## Owner scope and priority clarification — 2026-11-25

**Long-term product target is unchanged:** one ChatJS Node.js module consolidates the actual ChatGPT mobile, ChatGPT desktop and Codex CLI client capabilities. No one of those source/client families has been removed from the goal. Android Work, Windows/Desktop, and Codex CLI remain part of the overall target.

**Feature coverage is source-driven:** the complete capability surface evidenced by the supplied first-party clients remains in scope. Feature-domain labels do not restrict coverage. Preserve evidence, authorization, entitlements, privacy, host requirements, and service security.

**Temporary execution priority, not a scope change:** complete the ChatGPT Android client comprehensively first, covering the non-Work Android experience. During this phase, set aside Android Work, ChatGPT Desktop/Windows, and Codex CLI. This is sequencing only; preserve those capabilities and source findings in the long-term product backlog. Once Android non-Work coverage is genuinely complete and tested, resume the other source families. See CONTINUATION.md, TODO.md, and project-state.json.


## Owner scope confirmation and Android package inventory — 2026-11-25

The final ChatJS target remains ChatGPT Android/mobile + ChatGPT Windows/desktop + Codex CLI in one Node.js module. The current phase is Android non-Work only; Android Work, Windows/Desktop, and Codex CLI remain parked until Android non-Work is fully reconstructed, implemented and tested. This does not remove or reduce any long-term target.

The supplied Android XAPK was reverified in this session: SHA-256 `22923301cf5fdd01adb0334fcb98c1af9b6395cb1177926ee7b4c28295fb973d`, successful ZIP test, six outer entries, base APK 5,080 entries, ten DEX files and 111 Valdi modules. Static module assets include finance/account, maps/location, wallet, health, commerce/shopping, global search, Library, custom instructions, memory settings, conversation and voice areas. Exact asset names and evidence limitations are recorded in `ANDROID_CLIENT_PROTOCOL_FINDINGS.md`.

Feature-domain labels do not restrict Android non-Work coverage. Module presence is package evidence only—not entitlement, active route, reconstructed schema, or ChatJS implementation.


## Android source bytecode reconstruction — 2026-11-25

A temporary read-only QuickJS disassembler based on pinned `Snapchat/Valdi` commit `f5bc2dcfcb880109c908e0675968cb532231ca71` / QuickJS `2021-03-27` was built with a dump hook after `JS_ReadFunctionTag` restores the constant pool. Its harness uses `JS_ReadObject(...JS_READ_OBJ_BYTECODE)` only and never evaluates or invokes Android app functions. It successfully decoded three entries: `ChatGPTDirectResponseClient.js` (24,963 bytes, SHA-256 `e3ff57394f265f47c9a6a651e97d1f7fc752183ed06482c1de0bf8e0d2caa4ef`, 66 methods), `ChatGPTConversationApiClient.js` (9,050 bytes, SHA-256 `cee4c14430b8527d1b3572dcd44d1e3317ca32f0647c415e833ee4d138c77f74`, 56 methods), and `ChatGPTConversationEventDecoder.js` (14,503 bytes, SHA-256 `77964ad085e01f1366658a40c60f063933dec6c429baad1c475241a59ee80e48`, 22 methods). The analysis tooling and bytecode stayed outside Git and production dependencies.

Key source findings: authenticated direct send POST `/backend-api/f/conversation`; separate parent lookup GET `/backend-api/conversation/{encodedConversationId}`; requirements POST `/backend-api/sentinel/chat-requirements` with `{}`; default requirements provider emits `OpenAI-Sentinel-Chat-Requirements-Token` only when no challenge requires a separate device-integrity provider, otherwise fails closed. A separate native provider can be injected only behind Valdi >= 11 and a resolved device-integrity service. The send body uses the last user-authored message, conditional conversation ID, model, resolved parent ID, optional uploaded file parts, `stream:false` and timezone offset; route and field details are in `ANDROID_CLIENT_PROTOCOL_FINDINGS.md`.

The event decoder recognizes [DONE], message stream completion, resume-token and handoff events; builds continuation `{conversationId,eventOffset,token}`; supports Add/Append/Patch/Remove/Replace/Truncate delta operations; rejects unsafe path keys; limits delta paths to 2,048 characters and 64 segments; and the direct sender caps handoffs at three. Exact resume wire mapping, complete nested model/requirements schemas, public native integrity availability, guest routes and full upload protocol remain open. ChatJS runtime remains foundation-only.

## Android generated catalog and requirements schema — 2026-11-25

The decoded Android generated ConversationApiClient has method-level required/optional fields: ModelCatalogRequest requires boolean iim and supports_model_picker_upgrade_presets; ModelCatalogResponse requires string default_model_slug, optional models[] and versions[]; ModelCatalogModel.slug and ModelCatalogPreset.model_slug are optional strings; ModelCatalogVersion.intelligence_presets is an optional ModelCatalogPreset[] array; ChatRequirementChallenge.required is optional boolean; ChatRequirementsResponse.token is required string and turnstile/proofofwork/so are optional ChatRequirementChallenge[] arrays. Optional checks allow undefined but reject null; unmodeled additional properties are preserved. See ANDROID_CLIENT_PROTOCOL_FINDINGS.md. Remaining work is consumers/semantics for pass-through fields and each challenge descriptor, not these generated named-field decoders.


## Android stream and attachment method-level trace — 2026-11-25

A second static bytecode pass with the temporary, pinned Valdi QuickJS reader decoded the six Android stream worker/client/processor/protocol/contracts/assistant-response entries, ChatGPTFileUploadService, and the separate oai_file_picker policy entry. The reader uses JS_ReadObject deserialization and a dump hook after function bytecode and constants are reconstructed. It never executes app code; all app-derived payloads and third-party analysis tooling stayed outside Git and production packaging.

The stream host/worker enum and request-ID correlation, direct SSE versus injected polling mode, content-prefix delta handling, separate state/DIL/reasoning/entity-reference callbacks, and terminal errors are method-level traced. Direct resume creates a separate POST request at the initial path plus /resume with conversation_id, optional model, offset, stream:false, and x-conduit-token. Resume is direct-mode-only and capped at three handoffs.

The upload trace reconstructs POST /backend-api/files reservation, first-party Estuary multipart finalize/content-bytes branches, signed external PUT, POST /backend-api/files/process_upload_stream, trusted HTTPS origin/host constraints, Azure versus S3 headers, and file-picker policy. Limits: 10 files, 20 MiB per file, 25 MiB aggregate, 32,768-pixel maximum image dimension, 512-character file-name and 128-character MIME limits. Supported document extensions and exact MIME values are in ANDROID_CLIENT_PROTOCOL_FINDINGS.md.

An internal src/chatgpt/file-upload-policy.cjs helper was added with deterministic tests. It validates selection metadata/limits, padded Base64 data URL byte length, destination origin/host restrictions, and route/headers distinction. It does not send HTTP, authenticate, reserve/upload/process files, or expose a public API. The complete Node package check passed in the disposable current-main snapshot with 35 tests; the archive was built and inspected with nine module files. ChatJS remains foundation-only and all real ChatGPT workflows remain unimplemented.


## Android event dispatcher and response processor — 2026-11-25

Read the retained Android ChatGPTConversationEventDecoder and ChatGPTStreamingResponseProcessor disassemblies through the complete top-level dispatch and listener lifecycle. The decoder handles [DONE] before eventOffset increment; all other events increment the offset before decode. resume_conversation_token saves conversation/token state, stream_handoff returns a nonterminal conversation-bound continuation with the current offset, and message_stream_complete is terminal. Ordinary message updates separately track assistant text suffixes by message ID, reasoning, conversation-state transitions, model-written DIL payloads, and entity-reference snapshots.

The separate response processor batches Markdown parsing/rendering at 16 ms, carries independent text/state/DIL/entity/reasoning callbacks, flushes pending text before completion or failure, defers completion when output was rendered, and stops/clears timers on completion/failure/cancel. Cancellation does not fabricate a completion callback. The full source findings and caveats are in ANDROID_CLIENT_PROTOCOL_FINDINGS.md. This remains static source reconstruction; no production event decoder or ChatGPT streaming operation is implemented.


## Android requirements-integrity routing — 2026-11-25

The Android direct client normalizes chat-requirements: token must be non-empty, and any required challenge in turnstile/proofofwork/so sets requiresDeviceIntegrity. The default provider returns the requirements-token Sentinel header only when no such challenge is required, and otherwise fails closed. The alternate native adapter is selected only for Valdi >= 11 when a device-integrity service exists. It receives access token/account/backend/conversation/parent context, has explicit success/failure/cancel callbacks, validates paired header arrays and safe names/values, and accepts only a one-property app_attest_challenge JSON patch with a non-empty string. The internal native implementation and public APK availability remain unresolved; no token or challenge is synthesized. Full evidence is in ANDROID_CLIENT_PROTOCOL_FINDINGS.md.


## Android native integrity availability clarified — 2026-11-25

The supplied public XAPK contains the native DeviceIntegrityNativeModuleFactoryImpl registration marker and DEX implementation. Its Valdi factory creates a wrapper whose createDeviceIntegrityService constructs the class implementing DeviceIntegrityService. The request/response bridge shapes are confirmed (five string request fields; response bodyPatchJson plus headerNames/headerValues; success/failure callbacks and cancellation task).

However, the worker explicitly compares Context.getPackageName() to com.openai.chatgpt.internal and throws "Install the official-debug-signed internal Android application to verify this device." before HTTP when it differs. The supplied manifest package is com.openai.chatgpt. Therefore the factory code is bundled in the public APK but its native operation is unavailable to this public package. The outgoing internal package fields are behind the guard. Never spoof or bypass this check. A separate public-build provider is not found in this XAPK and remains open only as a cross-version source question.


## Android native integrity response bridge confirmed — 2026-11-25

The native DEX callback method is now traced: DeviceIntegrityResponse.bodyPatchJson is null, and the token bundle JSON (bot_token/play_integrity_token/chat_requirement_token) is carried by X-Sentinel-Payload. The other returned headers are OpenAI-Sentinel-Chat-Requirements-Token, OAI-Client-Type, OAI-Device-Id, OAI-Package-Name and User-Agent. This is not the optional Valdi app_attest_challenge body patch.

The HTTP helper path is also method-level reconstructed: bearer/account/device headers, POST JSON, redirects disabled, 30-second connect/read timeouts, Set-Cookie stored through CookieManager, secure first-party cookie validation, bounded response reading and cancellable disconnect. It uses a 256-byte random nonce for the first Standard Integrity token and a separate SHA-256 request hash over account/conversation/device/parent identity for the later token. It creates and persists a random install UUID in oai_device_integrity/device_id.

The helper hardcodes User-Agent ChatGPT/1.2026.209 (build 2620909), while the enclosing public XAPK is 1.2026.321 (2632129). The mismatch is observed and unexplained. The service worker still rejects public com.openai.chatgpt before HTTP because it requires com.openai.chatgpt.internal. No native operation was executed and no token/cookie/network request was generated.

Remaining source questions are retry attempt/backoff ceilings, DeviceRateLimits persistence/scope, cookie and UUID lifecycle, the UA mismatch, and any separate public-build implementation in another authentic source.


### Android catalog and chat-requirements helper implementation — 2026-11-25

The current main implementation adds private `src/chatgpt/android-conversation-api-schema.cjs`. It builds the observed `GET /backend-api/models` descriptor and `POST /backend-api/sentinel/chat-requirements` descriptor, validates the generated model-catalog and requirements response structures, preserves additional object fields, and rejects present null optional fields where the generated client checks only for undefined. The default requirements-token helper is fail-closed if any Turnstile/proof-of-work/`so` challenge is required. Nine focused tests passed locally; it is packaged and syntax-checked. The initial CI attempt exposed a stale expected archive manifest; after updating `tests/archive.test.cjs`, GitHub CI run `45600962485` passed the full check (44/44 tests, docs synchronization/link validation, archive generation and ESM/CommonJS installed-package smoke tests). CodeQL run `45600962380` succeeded on commit `6eff5056dc95db2c2780097d026aa1e7c2b82305`. The downloaded archive passed gzip/tar inspection and includes the helper.

This is a pure schema/request-descriptor helper only. No HTTP, account authentication, conversation send/stream, upload, challenge solving, or device integrity is implemented. The public XAPK's internal-only native package gate must remain intact.


### Android authentication validation and credential architecture — 2026-11-25

The supplied XAPK's decompressed `oai_authentication_session.valdimodule` (70,816 bytes; SHA-256 `5211ced4520704e13e14ebb1f2faf51a91de091877f596a5a0516bd8bebd8917`) was inspected for module/method identifiers, schemas, endpoint and validation strings. It reveals a generated account-check client, authentication controller, native credential service bridge, memory/unavailable/encrypted credential stores, request-credential renewal/revocation handling, bearer API service and validation functions. Visible controller stages include restore, interactive sign-in, token authentication, select account, sign-out, foreground admission/wait, operation-generation checks, cancellation, session validation/revalidation and secure save/clear. The Android secure store requires native secure storage and foreground access; observed errors fail closed when unavailable and require Android API 23+. Do not assume a portable Node host has this mechanism or use plaintext fallback.

Private `src/chatgpt/android-auth-validation.cjs` now ports bearer-token, account-identifier, header-name/value and trusted HTTPS origin predicates. Seven deterministic tests pass. The full repository CI run `45606423090` passed 51/51 tests, generated-state/link checks, archive creation and installed-package smoke tests; CodeQL `45606423246` passed on commit `acdf32c7413644be86cb1759ab9e1e041488c71b`. The downloaded archive and extracted helper smoke test passed, with archive SHA-256 `29e8d05e0986719832c629c5583ba4f460121ad0d38ebf106d8cf2d718649389`. The helper does not authenticate, persist credentials, access native storage, construct requests or perform network activity. At the time of this checkpoint, the safe origin-relative path validator, regex flags and generated account-check schema had not yet been method-decoded; later 2026-11-25 sections in this file and `ANDROID_CLIENT_PROTOCOL_FINDINGS.md` record their resolution. Native credential protocol, encrypted store lifecycle, token refresh/SSO/DPoP and the full account-switching lifecycle remain open.

## Android full module census and authentication method trace — 2026-11-25

Current supplied Android XAPK 1.2026.321 (`com.openai.chatgpt`, version code 2632129; XAPK SHA-256 `22923301cf5fdd01adb0334fcb98c1af9b6395cb1177926ee7b4c28295fb973d`) contains 111 Valdi module assets. All were decompressed (9,355,429 compressed bytes; 77,451,888 decompressed bytes). `ANDROID_CLIENT_MODULE_INVENTORY.md` records module names, per-module sizes/hashes and 19 module groups with route-like candidate strings. This is package discovery only. Candidate strings can be concatenated fragments, module imports, fixtures or telemetry. Ads and telemetry are excluded from ChatJS; `oai_background_execution` is not proof of Android Work. The older extracted APK's 121 modules are a separate artifact snapshot.

A temporary read-only QuickJS bytecode reader was rebuilt from Valdi commit `f5bc2dcfcb880109c908e0675968cb532231ca71` (QuickJS `2021-03-27`). It parsed the Valdi archive packet and length/padding entry format, then stripped the inner JavaScript marker. Seven auth-session JS entries were deserialized and disassembled after constant-pool restoration; the harness never evaluates application functions. Android native-library version/build compatibility remains unverified; reader and binaries stay outside the repo/runtime.

Method-level facts: bearer token, account-ID, header-name and trusted-origin regexes use `/i`; header control-character regex does not. `isSafeOriginRelativePath` requires `/`, rejects `//`, backslashes, `://` and ASCII controls. `SessionAuthenticatedAccountService` additionally rejects spaces and `#`. Account-check is GET `/backend-api/accounts/check/v4-2023-04-27`, with a descriptor containing only method/path. Top response requires `accounts`, with optional `account_ordering`; records optionally contain account and `can_access_with_session`; account metadata properties are optional and unknown fields pass through. Full nested union/nullable and `structure` schema remain open. Controller method names/states, native credential bridge, secure-store variants and revoked/SSO/renewal error classification were decoded; complete state/cancel/native-storage/refresh semantics remain open.

Private `android-auth-validation.cjs` now contains seven side-effect-free validators, including both source path layers, with ten focused tests. No authentication, credentials, secure storage, HTTP, login, account selection, DPoP, guest creation or device-integrity exchange is implemented. Never use plaintext credentials or bypass the native public-package integrity guard.
## Android account-check map schema and initial account choice — 2026-11-25

Method-level disassembly corrected an earlier array assumption: generated `AccountCheckResponse.accounts` is a dictionary/object map keyed by account ID, with each value decoded as `AccountCheckRecord`. Optional `account_ordering` is `string[]`. Record `account` and `can_access_with_session` are optional; account fields are optional `account_id: string`, `account_user_id: string | null`, `is_deactivated: boolean`, `name: string | null`, `plan_type: string`, `structure: string | null`, and `profile_picture_url: string | null`. Only `undefined` is omission; explicit null is accepted only for nullable string fields. Unknown properties pass through.

Controller account choices preserve the explicit ordering first and append remaining object keys. Missing records, explicit `can_access_with_session === false`, missing account objects, invalid/empty account IDs and `is_deactivated === true` are skipped. Results are deduplicated by normalized account ID; an empty result raises InvalidResponse. Name defaults to `Personal account`; optional account user ID/plan, recognized personal/workspace structure and HTTPS picture URL are normalized. During initial credential validation the controller prefers a choice matching credential `accountId`, then falls back to the first eligible choice. This does not show a picker; the distinct `selectAccount` operation still needs complete tracing.

Private `android-authentication-api-schema.cjs` now implements the GET descriptor, full decoded map/record/account types and the source-backed initial account normalization/selection logic with 12 deterministic tests. It performs no network/auth/session/storage operation. Previous array-based documentation is superseded. The controller/secure-store/native credential/refresh/DPoP lifecycle remains open.

## Android standalone selectAccount controller method — 2026-11-25

Decoded `OAIAuthenticationController.selectAccount` separately from first-login account preference. It returns when controller is disposed, app state is not allowed, state is not SignedIn/no session, requested ID is absent from the current session's account list, or requested ID is already active. It resolves the canonical choice by account ID from the existing `session.accounts` list. For a real switch it cancels `validationTask` if present, clears validationTask/revalidation, increments operationGeneration, emits `lifecycleChanges.next(currentValue)`, reconstructs a session with the existing access token/current account list/canonical selected account/new generation, and updates in-memory state to SignedIn. It then starts `saveSession` and attaches a warning-only catch (`The selected account could not be saved securely.`); it does not await save, roll back state or surface this failure through the state update. The save wrapper delegates to credential-store save, whose encrypted serialization/durability remain unresolved. The method itself neither performs a new account-check request nor displays the account picker. The upstream UI caller is not yet traced. This is source evidence only; ChatJS account switching/controller/credentials/storage/network remain unimplemented.

## Android restore and sign-in orchestration — 2026-11-25

Method-level disassembly establishes the controller entry paths. `restore` begins a `Restoring` operation, loads the credential store, returns `SignedOut` if no record exists, and calls native restore only when the record carries a `nativeSessionId`. The restored native ID must exactly match the stored one; the access token is accepted only after current operation-generation checks. Records without native ID use the saved access token. Invalid-token restore clears expired credentials; unknown restore failures become Storage. `restoreNativeToken` fails closed when the renewable/native provider is absent.

Direct `signIn` begins SigningIn and delegates to `authenticateAccessToken`, which trims and validates bearer syntax, validates the account, awaits secure save, then updates to SignedIn only for the current generation. Interactive sign-in requires an available first-party service and supported method; it waits for foreground admission, uses renewable native `Browser.signIn()` when available or the host-interactive credential request otherwise, and checks operation generation. Unfinished native sessions are cleared on cancellation/stale result or subsequent auth failure; cleanup errors are warning-only while original auth errors are preserved. These methods are source traces only: no native login, restore, credential, account or network operation ran. Exact native callback schemas, credential-store crypto/atomicity, controller concurrency, refresh/SSO/DPoP and ChatJS implementation remain open.

## Android credential-store record and admission methods — 2026-11-25

Decoded `OAICredentialStore` and controller credential-operation methods. Store factory: Web selects memory-only; Android requires API >=23; otherwise constructs `PersistentStore` namespace `com.openai.valdi.authenticated_session`, key `credential`, `userId: authenticated-session-bootstrap`, `enableEncryption:true`, `disableBatchWrites:true`, access policy `AnyAppState` without lifecycle or `ForegroundOnly` with lifecycle. Temporary unavailability is distinct from permanent construction failure; the latter selects `OAIUnavailableCredentialStore`. The wrapper uses JSON `fetchString`/`storeString`/`remove` with admission checks; PersistentStore owns encryption. Actual cryptography, key alias/source/rotation, keystore ownership, atomicity and multi-process guarantees are not shown.

Persisted outer credential must be either a non-empty trimmed accessToken with no nativeSessionId, or a non-empty nativeSessionId with no accessToken. Optional accountId must be a string. Optional `session` snapshot is version 1 with string baseUrl, optional finite numeric expiresAt and non-empty accounts array. Stored account requires string id/name; optional accountUserId/planLabel strings, isWorkspace boolean and pictureURL string. Unknown fields pass through. Invalid nested session/account metadata is dropped while a valid outer credential remains. `saveSession` parses JWT `exp` only for expiry snapshot metadata: access-token credentials include the nested snapshot only when finite exp exists; native-session credentials store nativeSessionId instead of accessToken and always include account/baseUrl snapshot, without exp metadata. This parsing does not verify JWT signature.

The controller serializes credential operations with a promise queue, generation checks, lazy store creation and foreground admission. It retries `PersistentStoreTemporarilyUnavailableError` after lifecycle changes when lifecycle is available, exposing `StorageTemporarilyUnavailable` state while waiting; it fails closed when no lifecycle exists. A private `android-auth-credential-record.cjs` helper implements the source-backed pure record codec and builder with 16 tests; no encryption/storage/authentication is implemented. Actual PersistentStore key/crypto/durability contract and a portable secure-storage adapter remain open. Never use ordinary file/plaintext persistence.

## Android OAIRequestCredential rejected-response classifier — 2026-11-25

Method-level disassembly of `oai_authentication_session/src/OAIRequestCredential` establishes the generated error envelope and recovery branches. ErrorEnvelope has optional/resilient `detail` and top-level `error`; ErrorDetail has optional string `code` and optional/resilient `APIError error`; APIError requires string `message` and has optional string `code`/`type` members. Invalid nested APIError is discarded; invalid detail.code makes the optional/resilient detail object unavailable. Classifier precedence: absent/invalid JSON/schema => None; if detail.error exists, only its code is checked for token_revoked/token_invalidated -> Revoked, otherwise None (no fallback); else detail.code require_sso_login -> RequiresSSO, token_expired -> Renew, other code -> None (no fallback); else top-level error code/type recognizes revoked/invalidated and require_sso_login only. Top-level token_expired is not Renew. Recovery calls `reportRevoked(accountId, true only for SSO)` for Revoked/RequiresSSO, catches its error with a warning, and resolves without token; Renew calls `accessToken(accountId)` only when the caller-supplied allowRenewal argument is truthy; None performs no action. This module delegates callback semantics to the request-credential context and does not itself prove secure clear, native refresh or request replay.

Private `src/chatgpt/android-request-credential-recovery.cjs` now implements the pure schema decoder, exact action precedence and explicit action plan; 17 tests pass. It has no callback/network/session side effects and is not wired to transport. The actual `reportRevoked` and `accessToken` methods, renewal/DPoP/SSO lifecycle, token propagation and replay semantics remain open.

## Android OAINativeCredential bridge wrapper — 2026-11-25

Method-level disassembly of `oai_authentication_session/src/OAINativeCredential` and the sibling `oai_authentication` modules establishes the Valdi-side native wrapper surface. `OAIAuthenticationService` exports `OAIAuthenticationMethod` values Browser/Codex and failure kinds Cancelled/Network/Rejected/Unavailable/Unknown; its runtime body only creates enums. `OAIRenewableAuthentication` and `OAIScopedAuthorization` modules have no runtime exports in this bundle (interface/type declarations are erased).

`getNativeCredentialClient(options)` requires `CompilerIntrinsics.isVersionAtLeast(483)` and `options.renewableAuthenticationService` to exist; otherwise it returns undefined. When available, it exposes signIn/restore/accessToken/clear. SignIn is wrapped as `{result: Promise, cancel()}`; cancel calls the underlying task's cancel method only after that task exists. Restore/accessToken delegate to the service. Clear registers callbacks named onCredential/onCleared/onFailure. A returned credential pair is validated for non-empty nativeSessionId and bearer token syntax; valid data is forwarded as `{nativeSessionId, accessToken}`, invalid data yields Unknown. The exact onCleared completion behavior and native callback argument/ownership contract are not resolved.

The controller maps native failures differently by context: interactive sign-in Cancelled -> Cancelled, Rejected/Unavailable -> InvalidResponse, other/malformed -> Network; native restore Rejected -> InvalidToken, Cancelled -> Cancelled, other -> Network. A separate controller mapper gated at runtime version >=14 converts Unavailable to PersistentStoreTemporarilyUnavailableError; this is distinct from the literal native-factory threshold 483. The Codex enum is only an Android auth method value, not evidence of Codex CLI support.

The compiler-intrinsic backing implementation, native method payload schemas, callback timing/cancellation guarantees, onCleared behavior, OS authentication UI, native session identity and secure-store operations remain opaque. No native operation was invoked. ChatJS has no native credential adapter, login or restore implementation.

## Android authenticated bearer API and bounded 401 replay — 2026-11-25

Method-level disassembly of `OAIBearerAPIService` (`oai_authentication_session/src/OAIBearerAPIService`, 10,393-byte JS entry, SHA-256 `f0fde9becf87d6efc012ea161b36ad1b50aa452f01142761a3d7ac570ce0d558`) establishes constructor checks, request headers, JSON request building, request task lifecycle, authenticated image handling and the 401 recovery/replay path. Constructor captures injected client/accessToken/accountId/onUnauthorized/requestCredential, validates bearer token and validates a supplied account ID. `makeRequestHeaders` creates Accept, Authorization `Bearer <token>`, optional ChatGPT-Account-Id. A JSON body present by `!== undefined` is UTF-8 encoded and adds Content-Type application/json. Sheep gateway header `x-openai-use-sheep: 1` is added only at CompilerIntrinsics runtime >=117 when `useSheepGateway === true`. Dispatch methods are GET/POST/PUT/DELETE/PATCH; PATCH requires client.perform.

Authenticated recovery: after initial request, cancellation, non-401, or undefined response body skips recovery. Otherwise TextDecoder decodes the body and `recoverRejectedCredential(requestCredential, accountId, bodyText, allowRenewal)` is awaited. Undefined replacement token returns the original 401 response. A returned token replays the same request exactly once and passes `false` to the next renewal gate. The caller's renewal flag is false only when Valdi runtime >=377 and `disableAutomaticRetries === true`; otherwise it is true. That flag gates the Renew -> accessToken call only; Revoked/RequiresSSO still report through reportRevoked/clear. No unbounded or generic transport retry is observed.

After the final response, callbacks receive status and decoded body (or image bytes/content type). Ordinary request onUnauthorized is conditionally called for a final 401 when the request-credential context exists; authenticated image has its own special 401 branch when the context is absent. Controller reportUnauthorized only invokes invalidateExpiredSession when its captured request-credential context is absent. Image URLs are first-party signed Estuary content URLs only; GET Accept image/*; require image/ content-type, present non-empty bytes and maximum 8 MiB.

Private `src/chatgpt/android-authenticated-request-policy.cjs` now implements the header/body/Sheep/renewal-gate/replay decision as pure functions; 13 tests pass. This is not a transport, credential provider or retrying client. No HTTP request or credential operation ran. The injected HTTP client, DPoP/token payload, actual native clear/renewal, first-party integrity and authorized live transport remain unimplemented.

 
## Android auth provider sweep and DPoP DEX findings — 2026-11-25

Re-opened the supplied Android APK and parsed all ten base APK DEX files for OAIAuthenticationService/OAIRenewableAuthentication implementations and OAIPlatformServices constructor/call sites. Only the already-seen generated Kotlin Function adapters Lxhq0 (OAIAuthenticationService) and Ldjq0 (OAIRenewableAuthentication) directly implement the service interfaces. They delegate to injected closures. OAIPlatformServices has typed auth/renewable fields and a full constructor accepting them, but its no-arg constructor leaves them unset and no direct full-constructor call was found in the DEX callsite sweep. This does not rule out reflective, native, CompilerIntrinsics or other runtime injection; the actual provider closure is still unknown.

DEX DPoP evidence: key repository uses alias prefix openai.login.dpop. and metadata keys key_pair_alias / pending_credential_deletion; metadata persistence failure has an explicit SaveCredentialsFailed path. Native crypto references AndroidKeyStore, EC/secp256r1, and SHA256withECDSA. DPoP JWS serialization fixes typ=dpop+jwt, alg=ES256; request auth plugin selects Authorization DPoP vs Bearer from an AccessToken.hasDPoPSigner field and adds a separate DPoP proof header. Ktor auth reads `WWW-Authenticate`, parses challenge schemes and selects the `DPoP` or `Bearer` provider; the separate outgoing DPoP proof plugin/provider is also traced. Correction: the only literal `X-Nonce` reference found is in `Ljz40.b`, a RevenueCat request-header builder with `Accept-RC-Element-Encoding` and `application/x-rc-format`, not the ChatGPT auth flow. The main JWS payload builder has no `nonce` field. The generic Ktor parser retains `WWW-Authenticate` parameterized challenges as `Lwuc0` (scheme plus a list of `Lwub0` name/value pairs) or token68 as `Lxuc0`, both based on `Lyuc0`. `Lph8` selects by scheme; its DPoP callback signature includes `Lyuc0`, but coroutine `Lqh8` does not capture the challenge and the provider call uses request context, with no read of the parameter list. Actual DPoP server-nonce consumption remains unproven. The literal `X-Nonce` reference is RevenueCat-only. Auth refresh code posts to https://auth.openai.com/oauth/token, distinguishes refresh_token_reused/token_expired/invalid_dpop_proof and has a separate proof-timestamp-correction retry path; exact retry bounds and all request/response payload fields remain open. The full proof claim set, nonce lifecycle, token wire payload, native provider and secure-key lifecycle remain open. A runtime setting named android_dpop_signing_concurrency and internal signing dimensions exist in source; do not add telemetry to ChatJS.

These findings do not add DPoP support to ChatJS. AndroidKeyStore ownership/non-exportability and first-party nonce/session state require a real host secure-signer adapter; never export/copy keys or fabricate proof/token results. No key, credential or request was created/executed.


### Android ES256 signature-format helper — 2026-11-25

DEX method `Ljj51.m(byte[], KeyPair)` serializes JCA `SHA256withECDSA` output from DER into fixed-width 64-byte `r || s` after unsigned integer normalization. A concrete `Lyt2.b(String)` caller uses it for a URL-safe 32-byte lookup-key nonce and public-key JWK; this is not proof that the same caller is the main DPoP JWT builder. ChatJS contains a private pure DER-to-ES256-format helper with seven tests (including Node crypto verification). It does not sign, generate/use/export keys, access a keystore, create a JWK/DPoP token, authenticate or make requests. Full DPoP/provider/host-signer work remains unimplemented.


### Android P-256 key lifecycle/JWK formatter — 2026-11-25

DEX `Lchy.d/f/e` provide AndroidKeyStore EC secp256r1 key generation/load/delete with SHA-256 digest. Cross-DEX callsites connect `Lcn8` and `Lqhk0`/`Lzt2` to the `openai.login.dpop.` alias family. The generic Valdi Keychain AES-GCM key under alias `Valdi` is a separate subsystem. DEX `Ljj51.p` plus `Ldk50` establish exact public EC JWK fields `kty`/`crv`/`x`/`y` and 32-byte affine coordinate/Base64URL encoding. ChatJS now has a private P-256 JWK coordinate formatter with six tests; it does not generate/load keys, sign, access a keystore, or implement DPoP. The exact relationship of this lookup-key proof to the main DPoP request flow remains unknown.


### Android DPoP proof serializer and clock alignment — 2026-11-25

The main proof path `Ln1d1.b` → `Lyls0.s` has header `typ=dpop+jwt`, `alg=ES256`, `jwk`; payload `htm`, `htu`, `iat`, `jti`, `ath`. The jti originates from 16 SecureRandom bytes; htm is POST; ath is SHA-256 of UTF-8 access-token bytes in unpadded Base64URL; htu lowercases scheme/host, removes default ports, preserves path spelling, defaults empty path to slash and omits query/fragment. iat is Instant epoch seconds plus stored server-minus-local epoch-second offset. The correction path calculates the offset from server epoch seconds minus local Instant epoch seconds and logs a timestamp-correction retry. ChatJS contains private signing-input/JWS serialization and an integer offset helper, but neither signs or obtains/persists clock state. The HTTP Date-header timestamp source and one explicit correction retry are now traced; offset holder lifetime/reset/persistence, other refresh retry branches, native provider and secure host signer remain open.


## Android OAuth refresh Date-header and single correction retry — 2026-11-26

DEX tracing now identifies the refresh response's HTTP `Date` header as the timestamp source. `Lxb8.g` obtains it with `Lxb81.e`, `Lk9y.a` parses it using its initialized GMT/date-format list, and the parsed timestamp is divided by 1000 before being placed in the refresh-result wrapper. `Lxb8.e` calls `Lxb8.j` to filter eligible failures; when a timestamp is returned it stores server-minus-local epoch seconds in `Lpvx.b` and invokes `Lxb8.g` once more. This is one explicit correction retry, not the global OAuth retry policy. `Lpvx` is an in-memory offset holder used in refresh/proof paths; persistence, expiry, DI scope and reset semantics remain unverified. No ChatJS DPoP/auth runtime was added.


## Android OAuth refresh correction classifier — 2026-11-26

`Lxb8.j(Likq0, Lu0p0, Ljb8)` has now been traced end-to-end. It requires the `Lpyy0` OAuth refresh request, a `Ly0p0` response-exception, and status 400/401/403. It compares the saved outgoing refresh `iat` (local Instant epoch seconds plus current `Lpvx.b`) to the parsed response `Date`: proceed only when request `iat - Date > 30s` or `Date - request iat > 300s`; otherwise return null. It inspects an `ApiServiceError` on the throwable or immediate cause. HTTP 400 with field `.c == invalid_grant` qualifies, as does either raw field `.b`/`.c` matching the exact set `refresh_token_reused`, `token_expired`, `invalid_dpop_proof`. The caller stores Date-minus-local seconds and performs one explicit corrective refresh retry. The raw field labels `.b` and `.c` are not relabelled as JSON properties; their serializer mapping remains open. These are static Android source findings only; ChatJS has no DPoP/auth runtime.


## Android ApiServiceError type/code field mapping — 2026-11-26

The Android network-response parser `Lwn00.a` reads nested JSON keys `type` and `code` and passes them to the second and third String arguments of `ApiServiceError`; the constructor stores those arguments in fields `b` and `c`, respectively. Therefore `ApiServiceError.b` is the JSON `type` and `.c` is the JSON `code`. The HTTP-400 `invalid_grant` check is specifically on `.c`/code; the refresh error allowlist is tested against either type or code. No telemetry or reporting behavior is copied into ChatJS.


## Android Ktor auth challenge vs DPoP proof plugin — 2026-11-26

`Lsh8.<clinit>` registers Ktor Auth and `Lxp` AccessTokenDPoPPlugin. `Lph8.invokeSuspend` reads `WWW-Authenticate`, parses challenge values, checks the `DPoP`/`Bearer` schemes and selects the matching provider. Separately, `Lrvx` registers `DPoPProofPlugin`, `Ltvx` exposes `DPoPProofProvider`, and `Lvp`/`Lfq` construct the outgoing Authorization/DPoP proof path. The only literal `X-Nonce` reference inspected is `Ljz40.b`, a RevenueCat request header map (which also has RevenueCat-specific headers), not the ChatGPT DPoP path. The traced main JWS payload has no nonce field. The product's actual DPoP server-nonce exchange remains open; do not claim it is absent or use RevenueCat's header as evidence.


## Android Ktor WWW-Authenticate parameter retention vs DPoP provider usage — 2026-11-26

`Lzuc0.c(String)` in `classes8.dex` (index 58378) parses challenge strings to `Lyuc0` objects. Parameterized `Lwuc0` extends that base and stores scheme plus `List<Lwub0>` name/value pairs and position; token68 `Lxuc0` stores the token68 value separately. `Lph8` uses `Lyuc0.a()` to select DPoP/Bearer and pairs challenge with provider. `Lsh8.a` has a challenge argument in its signature, but continuation `Lqh8` captures only request/auth inputs and the provider coroutine calls `Lxp.b` with request context. The recovered provider does not read the challenge parameter list or a nonce. This is evidence about this provider path, not proof no nonce mechanism exists anywhere in Android. `X-Nonce` remains RevenueCat-only.


## Android DPoPProofProvider vs DEVICE_KEY challenge signer — 2026-11-26

The registered Ktor DPoP provider callback is `Lkl40` wrapped by `Lsvx` and registered under `Ltvx.a`. Its coroutine creates `Lke`, which takes `Lyt2`, `Lpqc1`, and `Lb6p0`; `Lke.invokeSuspend` reads the P-256 KeyPair from `Lyt2.b`, uses `Instant.epochSecond + Lpvx.b`, request URL `Lpqc1.h`, and calls `Lyls0.s` for the main compact DPoP JWT. This uses the JWS fields `htm`, `htu`, `iat`, `jti`, `ath`, with no nonce claim in the serializer.

The only direct DEX callsite of `Lyt2.b(String)` is `Lsk00.a`, a separate `DEVICE_KEY` authentication challenge flow. `Lqk00` serializes `type`, `purpose`, `data`; the challenge type must be `DEVICE_KEY`. Nested `Lpk00` serializes `challengeId`, `challenge`, `purpose`, `issuedAt`, `expiresAt`, `signature`. `Lsk00` passes that challenge string to `Lyt2.b`, which signs its decoded 32 bytes with the same key pair and returns JWK/signature data as a separate result. This is not the main DPoP JWT and must not be conflated with a DPoP server nonce. Other native/provider nonce paths remain to be investigated; no absence claim is made.


## Android DPoP signer result/failure handling and retry guard — 2026-11-26

`Lgmq0.invokeSuspend` (classes5 index 16392) calls `Ln1d1.b` once per invocation and wraps success (`Lavb1`) or failure (`Lbvb1` subtype) inside `Lovx`. The outer `Lfq.a` authenticator obtains a concurrency permit, consumes the single result, and either creates the `DPoP ` authorization value or maps the underlying signer error and returns a credentials-acquisition failure. It maps platform exceptions including `UserNotAuthenticatedException`, `SignatureException`, `InvalidKeyException`, `KeyPermanentlyInvalidatedException`, and `DPoPSigningKeyUnavailableException` (with source error code). No repeated signer call/loop appears in `Lfq.a` or `Lgmq0`.

`Lyp.<clinit>` declares the Ktor request attribute key `DPoPClockRetryAttempted`. Correction: `Lwp.invokeSuspend` (classes2 index 58489) writes it on the `dpop_iat_out_of_range` response path; earlier no-writer scan was desynchronized because the temporary disassembler omitted width-2 DEX arithmetic opcodes `0x90–0xaf`. `Lwp` parses response Date, calculates server-minus-local Instant seconds, updates `Lpvx.b`, writes the marker through `Lq18.f`/`Map.put` with `kotlin.Unit`, clones request context preserving attributes and calls `Ldk31.a`. `Lwp` checks marker presence to block a second clock replay; `Lxp.b` checks it to short-circuit access-token provider reacquisition. This Ktor replay is separate from OAuth refresh Date correction in `Lxb8.e`.

`RequestDPoPMetadata` in `Lwvx` is observability data merged into OpenTelemetry span attributes: signing attempted/result/failure, first failure, retry outcome, keystore error, signing duration, queue wait, concurrency limit, header presence and auth scheme. The `OpenAI-Device-Key` literal in `Lil31.g` is a Sentry OkHttp diagnostic header-copy allowlist. Neither is a protocol feature and neither telemetry/header recording behavior is to be copied into ChatJS. Neither exact marker appears in the 111 decompressed Valdi modules.


## Android Ktor Lwp response recovery: corrected clock replay and token_expired path — 2026-11-26

Correction: the previous DEX scan claiming no writer for `DPoPClockRetryAttempted` was incomplete. The temporary instruction decoder missed width-2 DEX arithmetic opcodes `0x90–0xaf`; corrected decoding of classes2 `Lwp.invokeSuspend` (index 58489) finds the writer.

`Lwp` handles `ApiServiceError.c == dpop_iat_out_of_range` for an eligible DPoP request. It parses the response HTTP `Date` header via `Lk9y.a` to epoch seconds, calculates `responseDate - localInstant.epochSecond` (corrected opcode `0x9c` at pc `0x03f6`), stores the offset in `Lpvx.b`, puts `Lyp.b` (`DPoPClockRetryAttempted`) into the `Lfyc0.f` request attribute map through `Lq18.f`, and clones the request context with `Lfyc0.e`/`.d`, preserving attributes. The value is `Liec1.a`/`kotlin.Unit`; guards check key presence using `Map.containsKey`. It calls the Ktor retry callback `Ldk31.a` once with the copied context. `Lwp` checks the marker before re-entering this clock-recovery branch; `Lxp.b` checks it to short-circuit access-token-provider acquisition. This is one guarded Ktor request replay, separate from `Lxb8.e`'s OAuth refresh Date correction.

`Lwp`'s separate `token_expired` branch calls `Lcd01.d(currentAccessTokenString)` then `Lcd01.e()`. The default `e` calls `b(true)`. In credential-backed adapter `Lgk8`, `d` delegates to `Ld7x.d` (persist rejected access token in credentials repository); `b(true)` delegates to `Ld7x.j` with the current `Lt5i1` credential record and force/renew flag, entering `Lu5x.f` → `Ld7x.l`. Another implementation `Lisp0` returns `NoCredentialsAvailable`. The token-expired request replay count and complete renewal wire schema are still open.

Use only the corrected instruction-width decoder for PC-level DEX work; old PC references after the first arithmetic instruction may be desynchronized. No Android method ran and no ChatJS runtime code or tests changed.


`Lwp` also handles `ApiServiceError.c == token_expired` separately: it calls `Lcd01.d(currentAccessToken)`, then `Lcd01.e`; the default method calls `b(true)`. Credential-backed adapter `Lgk8` delegates `d` to `Ld7x.d` to persist the rejected access token and `b(true)` to `Ld7x.j`, entering `Lu5x.f` → `Ld7x.l` renewal. `Lisp0` is a no-credentials provider. Exact token-expired renewal wire schema and full replay ceiling remain open.


## Android OAuth refresh endpoint and request DTO — 2026-11-26

`Ld7x.p` delegates through `Ljn8` into `AuthApiImpl` `Lxb8`. `Lxb8.g` (classes.dex index 59395) contains exact endpoint `https://auth.openai.com/oauth/token`; `Lxb8.h` constructs `Lpyy0(Lyjq0.a, refreshTokenString)`. The `Lnyy0` serializer maps `Lpyy0.e/f/g` to JSON `clientId`, `refreshToken`, `grantType`; `.g` defaults to `refresh_token` and uses default-aware encoding. `Lub8.invokeSuspend` uses a Ktor `HttpClient`, attaches optional `ChatGPT-Account-ID`, a separate `DPoP` proof header, `oai-uit: True`, and serializes the `Likq0` body. `Ltb8.invokeSuspend` creates a DPoP proof for the literal token endpoint with `Lyt2` P-256 KeyPair and adjusted clock; it passes null method override, so `Lyls0.s` defaults to `POST`, and null access-token hash input. The refresh token is in the JSON body, not the DPoP access-token hash.

The client ID comes from injected `Lyjq0.a`; the refresh token string is carried through `Ld7x.p` → `Ljn8.a` → `Lxb8.h`. Do not hardcode actual client ID or any credential. The success response DTO `Llkq0` and conversion through `Ly4b1.h` into internal `Lvg8` are now traced; non-success response/error conversion, token-expired replay ceiling and remaining invalid-proof branches remain untraced. No ChatJS OAuth runtime exists.


## Android OAuth refresh success response and repository conversion — 2026-11-26

`Llkq0` success DTO is generated by `Ljkq0` in classes3.dex. Exact JSON properties/types: `accessToken` String `.a`; `idToken` String `.b`; `refreshToken` String `.c`; `expiresIn` boxed Integer `.d`; `earliestRefreshAt` boxed Long `.e`; `tokenType` String `.f`; `scope` String `.g`. `Ljkq0.<clinit>` (27217), `deserialize` (27219), and `serialize` (27221) confirm names and types.

`Ljn8.a` (classes.dex 27210) unwraps generic `La1p0`; success `Lz0p0.a` is `Llkq0`. It passes the DTO plus clock, credential binding/context and previous `Lvg8` record to `Ly4b1.h` (classes3 55485). The converter validates fallback-record identity, merges response token/scope/timing fields with selected old-record fallback values, constructs a new internal `Lvg8`, and returns `Lavb1` success. The repository returns the internal record, not raw response DTO. Non-success API/error conversion remains separate and incomplete; skip refresh-attempt diagnostics/telemetry when reconstructing ChatJS.


## Android OAuth refresh `Ljb8` response wrapper and failure classes — 2026-11-26

`Lxb8.g` returns `Ljb8` holding the API result `La1p0`, sent refresh `iat`, and optional response `Date` epoch seconds. Success is `Lz0p0` with `Llkq0` body; `Ljn8.a` calls `Ly4b1.h` to produce internal `Lvg8`. HTTP response failures are `Lu0p0` containing `Ly0p0`; `Lxb8.g` reads status, inspects the throwable/cause for `ApiServiceError`, and parses response `Date` to seconds. Generic transport/serialization failure goes through `Lw0p0`/`Lu0p0` without response Date, so it is not eligible for the Date-skew classifier `Lxb8.j`. Full HTTP/error/cancellation mapping remains open. Exclude request ID, CF-Ray and refresh-attempt instrumentation.


## Android Ktor token-expiry callback owner findings — 2026-11-26

The Android `messaging/rooms` `RetryExpiredAccessToken` callback comes from the ImagesCreationComposer Compose path: `Lqdl1.j` → `Lbdl1.j` → `Lxne0` → `Lbdl1.f` → `Le2e`. The observed root callback is `Ljup` discriminator 24 capturing `Lqo60`; it accepts `Lgjj0`, constructs `Lh2n0`, and dispatches to the application event handler. Ktor's `Lrg70.c(Le1u)` expects Boolean; `Li2e.c` passes its continuation directly to Function1 without adapting it; the observed `Ljup` implementation casts to `Lgjj0`. DEX type metadata says `Le1u` is a coroutine-continuation interface and `Lgjj0` is a final class with no interfaces. This static callback construction therefore does not prove a valid Boolean expiry decision. Never implement it as a working resend policy until the intended callback path/conditions are resolved. A ten-DEX field-reference scan found only the Le2e and Loe3 direct producers of `Lq6t.e`; dynamic/native injection and other builds remain possible.

## Android OAuth refresh failure and cached irrecoverable-state findings — 2026-11-26

Lwn00.a parses structured JSON API error objects, detail envelopes/arrays and OAuth error/error_description forms, while HTML or invalid JSON remains outside the structured API-error path. ApiServiceError fields are exception/cause + string a, type b, code c, nullable integer status category d, retry flag e, original JSON f, reason g. Ljn8.a preserves typed failure causes as API-result failures; attempt IDs/request IDs/CF-Ray/protobuf event metadata are instrumentation and never copied to ChatJS.

Lsoj1.h classifies irrecoverable refresh only for InvalidRefreshTokenException with HTTP 401/403, or CachedIrrecoverableError with HTTP 400 and structured API error code invalid_grant. On that condition, Ld7x.p persists response status in Lvg8.h and error string in Lvg8.i via guarded Lcn8.i/Ljm8 credential storage. Later forced renewal checks this cache and returns InvalidRefreshTokenException rather than retrying OAuth. Do not conflate this persistent failure marker with Ktor's in-flight cancellation state or either one-shot Date correction path. Static source only; no credentials or service calls used.
## Android OAuth retry and error-parser cancellation closure — 2026-11-26

Static reinspection of Android 1.2026.321 confirms `Lxb8.h` status set `{400,401,403}` and `Lxb8.i` error set `{refresh_token_reused, token_expired, invalid_dpop_proof}`. `Lxb8.j` needs a response exception, an eligible status, a real response Date, sent-refresh-iat skew outside the asymmetric 30s/300s bounds, and a recognized API error; HTTP 400 `invalid_grant` is a separate code branch within those gates. `Lxb8.e` is the only direct caller and invokes `Lxb8.g` once after storing `serverDate - localInstant` in `Lpvx.b`. A ten-DEX literal scan found no other `invalid_dpop_proof` reference.

`Ln5o.invokeSuspend` is a separate credential/auth callback recognizing refresh/session error strings, not another `Lxb8` retry caller and not an `invalid_dpop_proof` path. `Lwn00.a` avoids structured errors for HTML and typed body/converter parse failures; its generic exception handler calls `Le6o0.w/x` to rethrow cancellation if the coroutine Job is inactive, otherwise logs and returns no structured `ApiServiceError`. Static analysis only; ChatJS runtime refresh/signing remains unimplemented.
## Android lookup-key DEVICE_KEY proof DTO and DPoP distinction — 2026-11-26

LoginAuth lookup challenge model `Lqk00` serializes `{type,purpose,data}`; its `Lpk00` data has `{challengeId,challenge,purpose,issuedAt,expiresAt,signature}`. `Lqk00.a()` extracts only type `DEVICE_KEY` with usable fields. `Lsk00.a` calls `Lyt2.b(challenge)` and returns `Livk0` `{publicKey,challenge,deviceSignature}`. The JWK is `{kty:"EC",crv:"P-256",x,y}`. `Lyt2.b` base64url-decodes exactly 32 challenge bytes; `Ljj51.m` signs exact bytes with SHA256withECDSA, converts DER to 64-byte ES256 raw form; `Ljj51.p` builds base64url JWK coordinates.

`Lge70.invokeSuspend` (classes6) and `Lrk00.invokeSuspend` (classes7) call the helper. `Lqhk0` is LoginAuthSigningKeyManager and obtains `Lyt2` through alias prefix `openai.login.dpop.`. This nonce proof is not the OAuth DPoP JWT or its serialized payload. OAuth refresh `Ltb8` separately calls `Lyls0.s` with the Lyt2 KeyPair/URL/iat; `Lxb8.k` reads the alias. The wrapper/keypair abstraction is shared, but the precise same alias/instance continuity from lookup challenge through credential persistence and later OAuth refresh remains unproven. Do not claim keys either identical or separate. Keep LoginAuth DEVICE_KEY distinct from Codex remote-control device-key enrollment.
## Android DPoP alias persistence and LoginAuth key-source handoff — 2026-11-26

Account prefs: `Ldn8.f` reads `Lel8.key_pair_alias` into `Lz481.r`; `Lz481.d()` copies alias to `Lvg8.n`; `Lcn8.D(alias)` calls `Lzt2.c(alias)` to reload the `Lyt2`/KeyPair and fails closed with `SigningKeyUnavailable` when alias or stored key is missing. DPoP credential validation checks scheme `DPoP` and prefix `openai.login.dpop.`; unused prefix aliases are deleted via `Lcn8.h`/`Lzt2.a`; credential clear removes key_pair_alias.

`Lmhk0.a` LoginAuth coordinator selects existing account `Lsm8` -> `Lcn8.D(alias)` or new lookup provider `Lohk0` -> `Lqhk0.b(alias)`. The provider branch reads `Lozc1.i` (`lookupKeyAlias`), tries `Lzt2.c`, and may generate a fresh alias/key via `Lqhk0.a`/`Lzt2.b`. Both branches return the same Lyt2 wrapper through shared Lzt2 store and same `openai.login.dpop.` prefix. `Lmhk0.d` states reauthentication cannot register a lookup key.

The source proves shared DPoP key-management boundary and credential-bound alias reload; it does not yet prove the exact provider lookupKeyAlias-to-account key_pair_alias string assignment/equality. Do not claim every LoginAuth challenge and later OAuth refresh always use the identical alias until this write handoff is mapped. Static analysis only.
## Android provider alias equality guard — 2026-11-26

`Llli0.invokeSuspend` (classes7 method 30754) holds provider connection `Lozc1` and resolved key wrapper `Lyt2`, reads `Lozc1.i` (`lookupKeyAlias`) and `Lyt2.a` (alias), and compares them before continuing LoginAuth. This proves the provider-key branch resolves the exact alias advertised by that provider record. It does **not** prove that provider `lookupKeyAlias` is copied into the separate account preference `Lel8.key_pair_alias` / token record `Lvg8.n`; the persisted-account branch separately loads via `Lsm8` → `Lcn8.D`. Do not conflate these relationships.
## Android LoginAuth challenge transport route correction — 2026-11-26

The initial Lqk00 challenge response comes from Lb6p0.a (classes7 method 3532), whose Lcu8 descriptor has two observed implementations: Lbu8 = GET api/accounts/authorize (Lnxc0.b = GET), and Lau8 = POST api/accounts/authorize/native (Lnxc0.c = POST, retains Lozc1 provider). The separate Lb6p0.f path is api/first_party_authorize/next; Lf91.invokeSuspend sets up a later POST to this route and deserializes Lvi8 (Lvl8 + Ljl8). Livk0 is a subtype of Ljl8; the later source trace supersedes this earlier uncertainty: Lcgu passes the same signed object to a.j, Lf91 builds Lvi8, and Lti8 serializes it polymorphically as `data` in POST api/first_party_authorize/next. Static DEX evidence; no runtime auth implementation. The earlier progress attribution of first_party_authorize/next as initial challenge fetch was incorrect and is superseded. Static DEX inspection only.
## Android LoginAuth signed DEVICE_KEY proof submission — 2026-11-26

`Lcgu.invokeSuspend` (classes6 method 5130) casts successful `Lavb1.b` to `Livk0` at PC `0x00c5`–`0x00c7`, then passes that same value as `Ljl8` to `a.j` (classes7 method 7181) at PC `0x0112` with step `Lvl8.c`. `Lvl8.c` wire value is `lookup_key_authentication`. `a.j` constructs `Lk6p0`, whose coroutine calls `Lu0c.m` for `api/first_party_authorize/next`.

`Lf91.invokeSuspend` (classes5 method 13156) constructs `Lvi8(step,payload)`, stores it in `Lfyc0.d` outgoing request body, installs `Lti8` content serializer, sets POST and sends. `Lti8` serializer descriptor and serialization method (classes7 49861/49865) define JSON envelope `{origin_page_type,data}`; `data` uses polymorphic `Ljl8` serializer. In this branch the exact data object is the signer-produced `Livk0`. Thus signed DEVICE_KEY proof submission is now proven for this LoginAuth path.

Correction: `Lvi8` is the outgoing POST body, not response. The `Lu0c.m`/`Lk6p0` response uses `Lyl8`, which exposes `b():Lql8`, `c():Lvl8`, and `a():List`; full serialized response schema remains open. Static DEX/serializer evidence only.

## Android LoginAuth next-response union and result boundary — 2026-11-27

After the signed `Livk0` request, the Android `Lyl8` response is a sealed union dispatched by `Lam8.b` over 15 explicit `type` labels; a final `Lmiy` fallback exists, and not every `Lvl8` enum member is independently mapped. Generated serializers checked for lookup-key, external URL and error variants verify the root `{type,payload,errors}` envelope.

The `lookup_key_authentication` payload `Levk0` serializes `errors` and `deviceKeyChallenge`; the latter is `Lqk00` `{type,purpose,data}`, whose `Lpk00` data fields are `challengeId`, `challenge`, `purpose`, `issuedAt` (Long), `expiresAt` (Long), `signature`. The root and payload `errors` are separate `Lql8` instances.

`Lql8` fields are `isRecoverable` (nullable Boolean), `fieldErrors` (Map), `formErrors` (List), `metadata` (List). Metadata items are `Lml8` `{code,type,field}`, with nullable `field` enum values `password`, `confirm_password`, `code`, `birthday`, `username`, `email`, `country_code`, `phone`, `name`, `consent`, `recovery_key`, `unknown`. Generic map/list item types remain open. `Lyl8.a()` returns root metadata; repository `a.i` checks `account_deactivated`; `Li8p0.n` processes metadata.

`Lu0c.m`/`Lk6p0` separate `Lavb1` successful `Lyl8` from `Luub1(Throwable)` auth failures; `Le6o0.w/x` include a Job cancellation path that throws `CancellationException`. Full failure classification, `La0d1.g`, request headers/integrity/provider injection, every step payload, and provider-alias-to-account persistence remain open. These are static source findings only; ChatJS runtime auth/session/network capability is still unimplemented. See `ANDROID_CLIENT_PROTOCOL_FINDINGS.md` and `CONTINUATION.md`.


### Android LoginAuth about_you payload decoder — 2026-11-27

The `about_you` response discriminator maps to subtype `Lq4`, which carries a payload model `Lp4` plus a separate root `Lql8` errors member. The `Lp4` generated serializer `Ln4` declares `errors` and `fullName`, both optional in its descriptor. `errors` is encoded by the nullable `Lql8` serializer; `fullName` uses the non-null String serializer. This payload-level `errors` member is distinct from the root response variant's errors. A private `decodeAndroidLoginAuthAboutYouPayload` helper now validates this payload, while retaining the previously implemented `decodeAndroidLoginAuthErrors` helper. Eight focused tests cover both models. No full `Lyl8` union, other step payloads, LoginAuth transport or authentication is implemented.

### Android email OTP and BodyIntegrityPlugin trace — 2026-11-27

`email_otp_verification` response `Lm260` has payload `Ll260` with `errors?:Lql8?`, `emailVerificationMode?:Lfer0?`, and `loginMethods?:List<Lmnk0>?`. `Lfer0` values: `onboarding`, `post_onboarding_email_collection`, `password_reset`, `login_challenge`, `post_signup`, `post_registration`, `passwordless_login`, `passwordless_signup`, `unknown`. `loginMethods` item type is sealed interface `Lmnk0`; observed concrete implementers are `Lcnk0`, `Lfnk0`, `Link0`, `Llnk0`. Their wire discriminator and per-variant serialized payload details remain open; `Lqnk0` (`password`, `passwordless_otp`, `passkey`, `unknown`) is a separate enum used in concrete items.

The Android `POST api/first_party_authorize/next` request builder `Lf91` sets independent `NoAuth`, `NoIntegrityCheck`, and `BodyIntegrityCheck` attributes. `BodyIntegrityPlugin` `La4b` is wrapped by `Lx3b`, DI factory `Ly3b` constructs it with `Application`, `Lar31`, and injected `Lgeu0`, and interceptor `Lz3b` reads the same BodyIntegrityCheck attribute, evaluates a URL predicate and invokes the provider on the eligible path. It contains an explicit body-integrity token generation failure branch. Exact Ktor client identity between the DI-installed plugin and Lf91's `Lmvc0`, route predicate result, attribute interactions, and final token-header adaptation remain unproven. Never infer a working ChatJS integrity provider from these static findings.


### Android LoginAuth email OTP polymorphic item schemas and decoder — 2026-11-27

Ll260 is the email_otp_verification payload; its Lj260 serializer confirms optional nullable errors:Lql8?, emailVerificationMode:Lfer0?, and loginMethods:List<Lmnk0>?. The Lfer0 exact values are onboarding, post_onboarding_email_collection, password_reset, login_challenge, post_signup, post_registration, passwordless_login, passwordless_signup, unknown.

The Lmnk0 interface's polymorphic resolver is Lonk0.b(String): password selects Lfnk0/Ldnk0, passwordless_otp selects Link0/Lgnk0, passkey selects Lcnk0/Lank0, and its default branch selects Llnk0/Ljnk0. The separate Lqnk0 enum lists the wire values password, passwordless_otp, passkey, and unknown. The serializer mapping is traced; arbitrary unknown discriminator acceptance is not claimed.

Lcnk0 declares optional nullable challenge:Lmds0? and a type default of passkey. Lmds0 (Lkds0) has required non-null passkeyRequestOptions: kotlinx.serialization.json.JsonObject and mfaRequestId: String. The other three method serializers declare only type with the corresponding enum default.

A private pure decodeAndroidLoginAuthEmailOtpPayload helper now validates the three optional nullable parent fields, all nine verification modes, the four exact method types, and the nullable passkey challenge with required nested fields. Five tests were added, bringing this module's focused suite to 13. It does not decode the top-level Lyl8 union, accept arbitrary unknown method values, authenticate, sign or issue HTTP requests.


### Android LoginAuth BodyIntegrityPlugin fully traced header/body path — 2026-11-27

The exact LoginAuth HTTP client/plugin relationship is now proven. Ly3b creates Lx3b (HttpClientPlugin) around La4b; the plugin provider is included in the shared Lnnp0 client's Lnw31 provider set and registered by Lxx7 into Ltvc0. Lb6p0 clones the shared Ltvc0 maps into its dedicated LoginAuth Lmvc0; Lf91 uses that clone. Plugin registration is preserved by the configuration clone.

Lar31.w applies Lc4t0.a to the parsed URL host. Exact allow-list: api.openai.org, api.openai-staging.com, openai.com, chatgpt.com, chatgpt-staging.com; it accepts exact host or proper dot-boundary subdomain, not arbitrary suffixes. auth.openai.com is admitted by openai.com; the predicate is host-only with no path restriction. cdn.openai.com is in a separate matcher.

Lf91 independently sets NoAuth, NoIntegrityCheck, and BodyIntegrityCheck. Lz3b reads the third marker. On success it gets Looa1.c from the Lgeu0 provider result and calls the Ktor Ldvb0/Li9 headers builder with oai-android-play-integrity-token. On failure it maps Lu0p0 through Laad1.V and Lrnk1.j, then appends oai-android-play-integrity-token-failed with that normalized failure string. These are genuine outgoing HTTP header names and values, not telemetry labels. Lgmj1.d/e buffers the original Lner0 body and creates Lper0 with unchanged bytes and source content type, length and headers metadata; both branches continue the request pipeline with this wrapper.

This is only static source reconstruction. No Play Integrity service, attestation, account, key, Android method or network request was run. ChatJS has no equivalent integrity runtime/provider, no host secure adapter and no authorized LoginAuth transport. Effects of the separate NoAuth/NoIntegrityCheck attributes outside this plugin, provider failure taxonomy and server handling of the failed-integrity header remain open.
### Android LoginAuth contact_verification payload decoder — 2026-11-27

The contact_verification subtype is Liwt0 with payload Lhwt0; serializer Lfwt0 proves payload fields errors?:Lql8?, phoneVerificationMode?:Lfer0?, and loginMethods?:List<Lmnk0>?. Lifp0.c routes both email OTP and contact verification lists through the same Lifp0.a(List); that method casts list entries to Lmnk0, proving the shared polymorphic method interface and the same four source-enumerated method variants. phoneVerificationMode is the same Lfer0 enum as email verification, not a distinct phone-specific enum.

A private pure decodeAndroidLoginAuthContactVerificationPayload now uses the shared email/contact verification validator and exact existing Lmnk0 item decoder. Three tests were added; the focused response-schema suite has 16 tests. This still does not parse the outer Lyl8 union or implement LoginAuth authentication/transport. DEX evidence: classes7 Liwt0, Lhwt0, Ldwt0, Lfwt0, Lifp0.c, and Lifp0.a(List); base APK and classes7 hashes are recorded in ANDROID_CLIENT_PROTOCOL_FINDINGS.md. Static analysis only; no Android, account, key or network operation was run.
### Android LoginAuth contact_verification payload decoder — 2026-11-27

The contact_verification subtype is Liwt0 with payload Lhwt0; serializer Lfwt0 proves payload fields errors?:Lql8?, phoneVerificationMode?:Lfer0?, and loginMethods?:List<Lmnk0>?. Lifp0.c routes both email OTP and contact verification lists through the same Lifp0.a(List); that method casts list entries to Lmnk0, proving the shared polymorphic method interface and the same four source-enumerated method variants. phoneVerificationMode is the same Lfer0 enum as email verification, not a distinct phone-specific enum.

A private pure decodeAndroidLoginAuthContactVerificationPayload now uses the shared email/contact verification validator and exact existing Lmnk0 item decoder. Three tests were added; the focused response-schema suite has 16 tests. This still does not parse the outer Lyl8 union or implement LoginAuth authentication/transport. DEX evidence: classes7 Liwt0, Lhwt0, Ldwt0, Lfwt0, Lifp0.c, and Lifp0.a(List); base APK and classes7 hashes are recorded in ANDROID_CLIENT_PROTOCOL_FINDINGS.md. Static analysis only; no Android, account, key or network operation was run.
### Android LoginAuth external_url payload decoder — 2026-11-27

external_url maps to response subtype Lar70 with payload Lzq70. Outer generated serializer Lvq70 confirms type and payload are required and root errors is optional/nullable Lql8. Lzq70 contains exactly url:String; generated payload serializer Lxq70 names the JSON field url, marks it required, and uses the non-null String serializer Ljb81. Li8p0.g reads the payload URL and stores it separately from the step. Do not parse, normalize, or assume URL allow-list behavior from the DTO schema; navigation safety is a different concern.

A private pure decodeAndroidLoginAuthExternalUrlPayload helper now requires a payload object with a required non-null string url, defensively copies the object, and preserves extension fields. It intentionally accepts any string at schema level (including empty strings) because the generated DTO serializer performs string decoding, not URL validation. Two focused tests were added; the Android LoginAuth response-schema helper suite now has 18 tests. Static base APK/classes7 DEX analysis only; no Android method, account, credential, key or network operation was run. Full Lyl8 union, other step models and auth/transport remain unimplemented.
### Android LoginAuth token_exchange payload decoder — 2026-11-27

token_exchange maps to response subtype Luoa1 with payload Ltoa1 and separate root Lql8 errors. Ltoa1 has one String field; companion Lsoa1.serializer() resolves to generated serializer Lroa1, whose descriptor field is required JSON code and whose child serializer is non-null String Ljb81. A private pure decodeAndroidLoginAuthTokenExchangePayload helper validates only a required non-null code string, defensively copies the object and preserves extensions. It adds no code-format or network-exchange behavior. Two tests added; focused response-schema suite now 20 tests. Static classes7 DEX evidence and hashes are in ANDROID_CLIENT_PROTOCOL_FINDINGS.md; no app/account/key/network operation was executed.

### Android LoginAuth create_account_password and login_password payloads — 2026-11-28

The Android LoginAuth create_account_password response subtype is Lxxw with payload Lwxw; login_password is Ldpk0 with payload Lcpk0. Generated serializers Luxw and Lapk0 both declare errors and loginMethods as optional members, and wrap both child serializers as nullable. Their lazy list serializer factories (Llno selector 28 in classes5.dex; Lxia0 selector 22 in classes6.dex) both resolve to ListSerializer(Lonk0.e), the existing polymorphic serializer for Lmnk0. Thus both payloads are errors?:Lql8? and loginMethods?:List<Lmnk0>?, with the existing four source-enumerated method variants. Private pure ChatJS decoders decodeAndroidLoginAuthCreateAccountPasswordPayload and decodeAndroidLoginAuthLoginPasswordPayload now reuse the shared Lql8/Lmnk0 validators; four focused tests were added, taking this helper suite to 24. This is nested schema validation only: no password submission, credential workflow, outer Lyl8 union, authentication or network request is implemented. Evidence hashes and exact DEX mappings are in ANDROID_CLIENT_PROTOCOL_FINDINGS.md.


### Android LoginAuth login_passkey payload — 2026-11-28

The login_passkey union subtype is Lrok0 with payload DTO Lqok0; serializer Look0 is returned by Lpok0.serializer(). Its descriptor names errors, passkeyChallengeOption and fallbackAllowed. errors:Lql8? is optional nullable; passkeyChallengeOption:Lmds0 is required non-null; fallbackAllowed:Boolean is optional non-null. The child serializers confirm the nullable error adapter and direct (non-null) Lmds0/Boolean serializers. Lmds0 is the previously traced passkey option shape with required JsonObject passkeyRequestOptions and String mfaRequestId. Private decodeAndroidLoginAuthLoginPasskeyPayload and three tests now validate this nested DTO; helper suite has 27 focused tests. No passkey ceremony or authentication is implemented, and the optional fallbackAllowed default/meaning is not inferred.


### Android LoginAuth workspace payload — 2026-11-28

Workspace maps to response subtype Lp5i1 and payload Lo5i1. Lo5i1's generated serializer Lm5i1 (Ln5i1.serializer()) proves optional nullable workspaces and errors. workspaces lazy serializer is Lmec1 selector 10, returning ListSerializer(Lvn8.a), where Lvn8 serializes Lxn8. Lvn8's descriptor and child serializers prove required nullable id:String? and kind:String?, plus optional non-null name:String and reauthentication:String. Lxn8 storage order maps id→a, kind→d, name→c, reauthentication→b. Private decodeAndroidLoginAuthWorkspacePayload validates the envelope and every non-null item while preserving omitted/null behavior and extension properties; three focused tests were added, helper suite now has 30 focused tests. This does not infer reauthentication semantics, select a workspace or implement auth.


## Independent Android coverage audit — Subagent 3, 2026-11-28

Read `docs/ANDROID_COVERAGE_AUDIT.md` for the evidence-based Android non-Work matrix and prioritized defects. Overall verified Android client support remains foundation-only: no working authenticated/guest transport, session runtime, conversation client, product stream, or real file transfer. Private helpers (catalog/requirements, auth validation/account-check/credential policies, DPoP byte/JWK/JWS serialization, attachment policy, LoginAuth DTO decoders) are not public product APIs. The current-main LoginAuth envelope decoder accepts 15 explicit response labels, validates nine nested payload types, leaves six known payloads opaque and rejects the unresolved fallback. It is a private schema helper, not authentication.

Verification boundary: LoginAuth envelope and syntax-fix commits on code-bearing main `14ad8aba` passed CI run 46162580007 (166/166 tests, archive build/extraction and installed ESM/CommonJS smoke tests) and CodeQL run 46162580030. A later Subagent 4 bearer-header validation source/test change (`963c3260`/`a97560a9`) post-dates that run and remains pending full CI/CodeQL. No local checkout or local npm check was available. Current main branch only; no open issues/PRs observed.


### Android bearer-header validation parity — 2026-11-28 — Subagent 4

The Android `OAIBearerAPIService` constructor validates its access token using `isValidOAIBearerToken` and any defined account ID using `isValidOAIAccountIdentifier` before building authenticated headers. The ChatJS private bearer-header helper previously checked only primitive string types. Subagent 4 corrected this by reusing the already source-backed validators and added negative tests for empty/malformed tokens and account IDs. This is local policy validation only; no request, auth/session operation, credential refresh or network transport is implemented.


### Audit verification and parallel follow-up correction — 2026-11-28

The LoginAuth response-envelope decoder and tests passed CI run 46162580007 on code-bearing commit `14ad8aba`: 166/166 tests, `npm run check`, 19-file archive build, installed CommonJS/ESM smoke tests; CodeQL 46162580030 passed. After that green run, Subagent 4 changed `android-authenticated-request-policy.cjs` to apply source-backed bearer-token/account-ID syntax validation and added a CRLF regression case (commits `963c3260`, `a97560a9`). That latest code change has no verified CI result yet; do not transfer the 166-test result to the new code. Subagent 1 also recorded static Android manifest declarations in `ANDROID_MANIFEST_FINDINGS.md`; declarations are not granted permissions or ChatJS feature support.


### Subagent 4 bearer validation verification — 2026-11-28

The private Android bearer-header policy helper now applies the source-backed token/account ID validators and rejects malformed values before header construction. It includes CRLF-injection regression coverage. Main snapshot `db92496d188790cdaaa3b151da3f9c5cabacbf68` passed CI run `46163168374` (167/167 tests, `npm run check`, archive/extraction and installed CommonJS/ESM smoke tests) and CodeQL run `46163168380`. Artifact `15270676314` and its nested 20-entry `ChatJS.tar.gz` were inspected. This remains request policy only; the actual injected Android HTTP transport, auth/session runtime, DPoP signer and integrity provider remain unimplemented.


## Package compatibility and reliability audit — 2026-11-28

Subagent 3 corrected an ESM type/runtime mismatch by exposing named `ChatJS` from `src/index.mjs`; added separate conditional NodeNext ESM `.d.mts` and CJS `.d.cts` declaration files; completed the public SSE error constructor/EventEmitter declarations; and added strict ESM/CJS consumer fixtures. TypeScript 5.9.3 is a pinned development-only dependency. The archive verifier checks exact archive manifest, all `src/**/*.cjs`/`.mjs` files, package export targets, installed CJS/ESM parity and NodeNext TypeScript compilation. CI now installs locked dev tooling before `npm run check`.

Two independently identified SSE defects were fixed: field values were counted twice toward the configured event byte cap, and awaiting `iterator.return()` could hang cancellation for a non-cooperative async iterator. The parser now counts each field line once and requests cleanup without awaiting it. This makes parser cancellation prompt but cannot force a source to release resources if it ignores its own cleanup contract.

Detailed findings and test coverage: `docs/PACKAGE_COMPATIBILITY_AUDIT.md`. At handoff, new CI/CodeQL results were not yet verified; do not claim this audit's new checks passed until the latest main head is confirmed green. Generic SSE is not a ChatGPT-specific stream decoder and no Android transport was added.


Subagent 3's final compatibility pass also:
- made the package verifier compile NodeNext fixtures through the TypeScript API and import its extracted ESM consumer in-process;
- corrected the early-break SSE test to distinguish prompt parser return from eventual source finalization;
- explicitly bases CommonJS declaration errors on `globalThis.Error` to avoid the exported `ChatJS.Error` namespace member shadowing the global type.

Only a direct Node syntax check of `src/sse.cjs` and the official TypeScript 5.9.3 tarball integrity were verified in the isolated VM. Full npm install/check and node test processes exceeded the VM execution limit; the final in-process verifier was not executed. Latest push CI/CodeQL must be checked before claiming the new tests or consumer type checks passed.


The final SSE early-break regression uses a custom async iterator with a never-settling `return()` promise, asserts the consumer's `break` completes promptly, and confirms `return()` was requested. This is committed in 03528b1c and 7758bb5e, but not yet executed due the isolated VM test-runner timeout; verify the current-main CI result before claiming it passes.


## Subagent 4 handoff — Android native HTTP manager trace — 2026-11-29

The Android Valdi HTTP investigation establishes the Java factory/provider registration surface and JNI proxy boundary, but not the concrete HTTP engine. `ModuleFactoryRegistry.registerModuleFactoriesFromContext(Context)`, `StreamingHTTPClientNativeModuleFactoryImpl.onLoadModule()`, `ModuleFactoriesProvider.createModuleFactories(Object)`, and `NativeBridge.registerModuleFactoriesProvider(long,Object)` are present. Java `HTTPRequestManager` is abstract for ordinary requests; its default streaming method returns null. `HTTPRequestManager$CppProxy` delegates both methods to native JNI. The ARM64 library exports corresponding request, completion, streaming listener/handle and module-provider JNI functions and retains Valdi/Djinni factory/proxy names. Ordinary `HTTPRequest` is `(String url, String method, Object headers, byte[] body, int priority)`; response/streaming DTO fields remain incomplete.

Exact stopping point, hashes, JNI symbols and unresolved provider/engine/body/backpressure/callback/cancellation/configuration questions: `ANDROID_NATIVE_HTTP_MANAGER_TRACE.md`. Do not equate packaged OkHttp/Ktor with the Valdi engine; OAuth Ktor remains separate. No ChatJS transport was added because the real behavior is not yet traced.

Current main CI run 46174954026 failed before tests on a syntax error at `scripts/test-package-consumers.cjs:162`; CodeQL 46174953974 passed. No local npm check was possible in the isolated source-inspection session. This remains a package-verification blocker.


## 2026-11-29 — Android voice, media and host capability findings (Subagent 1)

The detailed method-level DEX/Valdi record is docs/ANDROID_VOICE_MEDIA_HOST_FINDINGS.md. It traces composer dictation WebSocket/audio capture and batch fallback, separate VoiceService Dictation/Advanced modes, Voice Mode foreground microphone gate and MediaProjection/LiveKit screen share, Read Aloud speech synthesis/MediaSession, FilePickerService/camera permission, authenticated image gallery and image-generation result markers. It records exact known routes/event fields and explicitly leaves unknown serializer, video and image-generation paths unresolved. These are source findings only; no ChatJS voice/media workflows or host adapters are implemented. No app, permission, account or network operation was performed.


Subagent 1 follow-up verification on 2026-11-29 confirmed DictationService as a distinct native contract from VoiceService and composer DictationStreamingClient: createSession(options, observer), audio-level/speaking-challenge capability queries, start/stop/cancel/dispose, and transcript/recording/error callbacks. The owner call path and full DTO field names remain unresolved.


## Subagent 4 — Android Valdi HTTP transport findings — 2026-11-29

The app-level Android transport under ordinary Valdi `NativeHTTPClient`, Java `NativeStreamingHTTPClient`, and the separate `HTTPRequestManager` streaming handle is traced to `java.net.HttpURLConnection`. Runtime wiring flows from `Lb6.a()` application Context and `ModuleFactoryRegistry.registerModuleFactoriesFromContext(Context)` through `Lbqd1.<init>`, which injects an `Luhs` scheme router for `http://` and `https://` via native `NativeBridge.setRuntimeManagerRequestManager(long,Object)`. The C++ `HTTPRequestManagerModuleFactory` and Valdi/Djinni provider boundary are visible by retained type names, but their stripped implementation remains opaque.

Ordinary `Lvqy` requests disable redirects and use 30-second connect/read timeouts; response bodies are buffered. The distinct NativeStreamingHTTPClient factory returns `Lv781`, which schedules `Lh881` on a cached thread pool, uploads a complete byte array and streams response data in 8192-byte callbacks. The separate `Lg881` HTTPRequestManager stream handle uses byte-credit download demand and 65,536-byte upload credit. OAuth Ktor remains separate. See `ANDROID_NATIVE_HTTP_MANAGER_TRACE.md` for DTOs, DEX/JNI evidence, hashes, and exact remaining blockers. Do not implement a transport until upload, terminal callback and cancellation behavior are proven.

Current main `01606873ea071b1cad3b7202bc0b6c252a53b208` CI `46201103464` and CodeQL `46201103398` passed; 181 tests and the 21-file archive/package consumer checks are green.


## Verified Android transport trace — 2026-11-29

The app-level Android Valdi HTTP paths are source-traced to java.net.HttpURLConnection. Ordinary NativeHTTPClient manager requests, the Java NativeStreamingHTTPClient module, and the separate HTTPRequestManager streaming handle are distinct paths; OAuth Ktor remains separate. Runtime injection, DTOs, timeout/redirect settings, response buffering/chunking, byte-credit demand and upload credit are recorded in docs/ANDROID_NATIVE_HTTP_MANAGER_TRACE.md. Remaining blockers: stripped C++ factory internals, HTTPRequestManager streaming upload writer/re-credit and onUploadStopped, callback/cancellation races, ordinary response InputStream closure, and Android OS URLConnection internals.

Verified code-bearing snapshot 00a737e5410feba8039e932a45e68dd589d9494a: CI 46203130281 and CodeQL 46203130260 passed; 181/181 tests, 21-file archive and package consumer checks passed. Artifact ZIP SHA-256 b914d007f407b9b98eff1ce9f4074131c527db51cd1cae88d7eaea8532eccbd5; TAR SHA-256 2449fccb1642a394955292959ee351ad6b13bd3d61e0f84c186bd40936fa87e5.


### Subagent 3 package reliability update — 2026-12-01

The exact pre-fix main snapshot `cef5ffd143cf96696f1ac78fcc8b851ba23fa990` passed CI 46203323205 and CodeQL 46203323155: 181/181 tests, 21-file archive, installed CommonJS/ESM smoke tests and NodeNext TypeScript consumer compilation on Node 26.13.1 / TypeScript 5.9.3.

A new confirmed client lifecycle defect was fixed: `ChatJSClient.close()` previously failed to remove listeners if a close listener threw. Listener removal now runs in `finally`, preserving EventEmitter exception propagation. A regression covers exception identity, later-listener ordering, listener removal, closed state and repeated close. Commits: 91bb042c1c7193595945f2ab714b8ba71a95147e and 2f555240a7e9ac2705acddba9c1031a8571b2a2a. CI 46686714936 and CodeQL 46686714799 must be checked before claiming the fix has passed.


Subagent 3's 2026-12-01 package audit also fixed a concurrent archive completeness regression: Subagent 2's `src/chatgpt/android-conversation-event-decoder.cjs` was included in lint/source but missing from the explicit distribution manifest. Added it to the archive builder and exact archive fixture (commits 68ee5233 and 4618cea8); the recursive package-consumer check caught the omission after all 182 unit tests passed. The new packaging commits require a successful current-main CI/CodeQL run before verification is closed. Subagent 2's implementation and tests were not modified.

Package verification follow-up: the explicit archive manifest and exact archive test now include Subagent 2's `android-conversation-event-decoder.cjs`. CI's archive test passed, but the overall suite then stopped at Subagent 2's test line 185: removing `/list/0` from `[1,2,3]` yields `[2,3]` under the implementation's splice behavior while the test expects `[3]`. Subagent 3 did not modify that product decoder or its tests; Subagent 2 owns the correction. Since `npm test` failed, the downstream `test:package` check has not yet executed on that head.

## Android guest-session protocol follow-up — 2026-12-01 — Subagent 1

The detailed source trace is in `docs/ANDROID_GUEST_SESSION_PROTOCOL_TRACE.md`. Current evidence confirms the local Android guest lifecycle: `Lvr71` has Unauthenticated/AnonymousSession/LoggedInSession; `Lov31` persists guest/auth metadata; RootViewModel runs the distinct install-referrer AccountSelector attempt then `Lgs31.b → Lau31.G`; SessionManager serializes local transitions with a mutex, consults local model/feature/session state and updates `Lvv31` DataStore; logout and unsupported-guest handling retire local `sessions/guest-*` storage. The unauthenticated “refresh” branch `Lis31 → Llzx.u → Lau31.u` is local reconciliation in the inspected methods, not a proven HTTP refresh. The source of the opaque guest path values and any server identity are unknown.

The anonymous route constants `/backend-anon/f/conversation*` remain attributed to `Lx4k0` LocationCookieInitializer during `locationPermissionCookieSettings`, not the guest composer. The authenticated `ChatGPTDirectResponseClient` is account-scoped (Bearer access token + ChatGPT-Account-Id), uses the authenticated backend conversation path, integrity gates and SSE; no guest parity is established. No `/backend-anon` string was found in the 111 decompressed Valdi modules (bounded negative result only). Temporary Chat markers are distinct conversation-mode UI/metadata, not the guest session enum.

No guest create/refresh HTTP builder, guest composer prepare/send schema, server-issued identity provenance or guest stream protocol is identified. Do not implement guessed routes/DTOs/credentials.

Subagent 3 also reproduced and fixed cross-realm SSE chunk rejection: genuine `Uint8Array` objects created by Node's `vm` module fail host-realm `instanceof Uint8Array` despite having the correct typed-array internal tag. The parser now uses `ArrayBuffer.isView` and the intrinsic typed-array tag getter, retaining rejection of Uint8ClampedArray, Int8Array and DataView. A focused Node vm regression is committed (2e1f6b9f, c6530d9b). Subagent 2 corrected its unrelated array-remove test expectation in b3a04baa; current-main CI/CodeQL verification is pending.

Subagent 3 additionally changed generic SSE parsing to decode each source Uint8Array in bounded 16 KiB windows with streaming TextDecoder state. This avoids an extra full-chunk decoded string allocation before line/event enforcement or event delivery and permits backpressure between windows; it does not constrain the original chunk allocation supplied by the source. A regression covers a four-byte UTF-8 character split at the internal window boundary. Commits 3759205f, 5e33df0b, b111a547. Current-main CI/CodeQL must confirm the final test suite.


## Superseding Android conversation decoder status — 2026-12-01

The earlier statement that ChatJS has only generic SSE and no product-specific event decoder is superseded. Subagent 2 added a private `src/chatgpt/android-conversation-event-decoder.cjs` layered on generic `src/sse.cjs`, with deterministic tests. It covers the source-verified `[DONE]`/`message_stream_complete` terminal and event-offset rules; resume token and handoff continuation; a pure `/resume` request descriptor, three-handoff count and close-after-text classification; assistant/tool message validation, plain-text suffix extraction and reasoning-class routing; six delta operations and JSON-pointer path validation; a private response processor with 16 ms batching, bounded buffers, final flush/failure/cancel; and a stream consumer dispatching terminal, error, abort and close-after-text outcomes. It is not a public API and performs no network/transport/auth operation.

Code-bearing commit `49bb410407fc7d836edb9c4e462a063a1ae9d8f2` passed CI `46689552969` (`npm run check`, 217/217 tests, 22-module archive, installed archive manifest, CJS/ESM and NodeNext TypeScript checks) and CodeQL `46689552862`. The artifact ZIP SHA-256 is `33fd23729302d8b72cd1457f80fb4e3db88f713ed2170d85f6ff0a1bfaccfa5c`; inner TAR SHA-256 is `419420f8db7eeaa8c51ddfab6d263f109c8e7e5d3667aa76ec98d7a368bcc31d`. Subagent 3's cross-realm Uint8Array and bounded 16 KiB SSE decode-window fixes are included in this passing snapshot.

Do not overstate coverage: complete generated event subtype/polymorphic schemas remain open, including exact visually-hidden and thinking-preamble markers, full reasoning accumulator/snapshot, DIL schema/extraction, entity-reference nesting/deduplication, and non-text content. Delta envelopes are normalized/validated but are not integrated into a source-equivalent worker channel-state seed. Markdown block conversion and completion delay are incomplete. The three-handoff limit and resume descriptor are implemented as pure helpers only; actual worker correlation, transport close/cancel/reconnect, `/resume` execution, interruption recovery and history synchronization remain unimplemented. Guest-session networking is separately unresolved. The 2026-12-01 Subagent 2 handoff and remaining tasks are in `docs/CONTINUATION.md`, `docs/ANDROID_CLIENT_PROTOCOL_FINDINGS.md`, `docs/ANDROID_COVERAGE_AUDIT.md` and `docs/TODO.md`.


Subagent 3 package reliability work is verified on code commit `49bb410407fc7d836edb9c4e462a063a1ae9d8f2`: CI 46689552969 and CodeQL 46689552862 passed. CI used Node 26.13.1 and reported 217/217 tests, 22-file archive, installed CommonJS/ESM parity and NodeNext TypeScript consumers (TypeScript 5.9.3). The artifact was downloaded and independently inspected (inner tar SHA-256 `419420f8db7eeaa8c51ddfab6d263f109c8e7e5d3667aa76ec98d7a368bcc31d`); it contains all 15 source modules, all declarations and all export targets. Changes: close listener cleanup in finally, cross-realm Uint8Array input acceptance, bounded 16 KiB incremental SSE decode windows/backpressure, and inclusion of the private Android event decoder in the archive. Subagent 2 corrected its intermediate event decoder test failures before the final passing run. Node 22.16.0 received focused local checks only; full suite support beyond Node 26.13.1 is not claimed. Subagent 3 did not edit Android product decoder/transport implementation.


Subagent 3 extended package compatibility verification on 2026-12-01: ChatJS now declares `engines.node >=22`, with independent Ubuntu CI jobs for Node 22.x, 24.x and 26.x. CI 46691712784 passed 218/218 tests, archive/package consumer verification and NodeNext TypeScript fixtures on 22.23.5, 24.22.3 and 26.13.1. The subsequent package/lockfile metadata commit `c2180968` passed the same three CI jobs in run 46691882488. An additional SSE regression verifies the parser removes its AbortSignal listener after normal EOF and abort cancellation. This does not certify Windows/macOS or host-specific adapter compatibility.

The Node.js >=22 package metadata head `c2180968e886e012ce4decb0ca627e4b6d94a628` passed both CI `46691882488` (Node 22/24/26) and CodeQL `46691882413`.


Subagent 4 added a private, unwired Node.js ordinary Android HTTPRequestManager transport adapter at src/chatgpt/android-http-transport.cjs with local HTTP/HTTPS tests. It handles only ordinary buffered requests; NativeStreamingHTTPClient, HTTPRequestManager streaming byte-credit and OAuth Ktor remain separate. Node-vs-Android timeout/TLS/agent differences and unresolved native streaming questions are documented in docs/ANDROID_ORDINARY_HTTP_TRANSPORT.md. The private source is included in the internal archive and syntax-check chain to satisfy the existing package-consumer invariant; it remains unexported and unwired. The minimal packaging changes were necessary after CI exposed that invariant. Final corrected-commit CI/CodeQL verification is pending.


### Android guest provider-boundary handoff — 2026-12-01

The guest follow-up now narrows the unresolved service boundary. The identified `Lau31` dependencies are `Lvv31` session DataStore, `Lcn8` AuthStorage, `Lsk8` AuthRepository and `Lof70` Statsig; none is a proven guest HTTP client. The DPoP/credential-refresh path is separate AuthSession work. The generic `Lb6/Lbqd1/Luhs` Valdi HTTP manager registration has no demonstrated call edge from SessionManager or a guest composer. `Lr10/Lqz8` is QR sign-in, `Lx4k0` is LocationCookieInitializer, and `ChatGPTDirectResponseClient` is account-scoped. The no-`/backend-anon` scan across 111 Valdi modules remains bounded, not proof that no DEX/native/injected guest service exists.

The exact missing link is the complete `Lau31` constructor/provider binding plus a concrete guest-client implementation and first request-builder/transport callsite. The producers/writes of both opaque `Lxk8` values and associated `Lks31` state remain unknown. Do not infer identity types, endpoints, DTOs, or streaming parity. No guest runtime implementation was justified.


Subagent 3's 2026-12-01 package portability follow-up: Windows Server 2025 exposed a CRLF/LF mismatch in the generated Markdown check; root `.gitattributes` now forces LF for tracked text. A later CI run exposed the archive invariant after Subagent 4 added a private ordinary HTTP module; the module was added to the archive allowlist, archive expected-file test, and syntax-check list without changing public exports. Cross-platform artifact comparison then found gzip header OS-byte drift (Windows 10 vs Unix 3) despite identical TAR payloads; the builder now sets byte 9 to 255. The compressed package archive is byte-identical across inspected Ubuntu, Windows, and macOS artifacts: gzip SHA-256 `d688bd630a0c0203a21d7d922b2c996f5ffaf9551af8e398b9bbc74557b85db9`, decompressed TAR SHA-256 `148de727294aaa627875e9364c23801caaa80e20e19bcce2fcf4f22ed5449524`.

Latest CI run `46709472634`: 7/9 jobs passed (Ubuntu 26.04 Node 22.23.5/24.22.3/26.13.1; Windows Server 2025 Node 22.23.5/24.22.3/26.14.0; macOS 15.7.9 Intel Node 24.19.0). Each completed job passed 233/233 tests with no skips, archive/manifest checks, installed CJS/ESM consumers and NodeNext TypeScript fixtures. macOS Node 22.x and 26.x were queued at last inspection; do not claim them as verified. CodeQL `46709472589` passed.


Final documentation snapshot `33ae4531fbbc516c03875a49c852143ae78d1d7d`: CI `46710480741` passed six Ubuntu/Windows Node 22/24/26 jobs (233 tests each, no skips); macOS 15 Intel Node 22/24/26 remained queued. CodeQL `46710480555` passed. Current package archive SHA-256 is `a805dc49f6c99aac65415cbb8098fc3e5b48d622a38744531b7119366d460a59`; decompressed TAR SHA-256 is `ddb3b37d089383f024f0da173d01d3e35a9126fdac71c293e17bff419e406401`, matching across all six Ubuntu/Windows artifacts.

### Round-4 ordinary HTTP transport integration — 2026-12-03

The private Android ordinary HTTP adapter is implemented in `src/chatgpt/android-http-transport.cjs`, with local-server tests in `tests/android-http-transport.test.cjs` and design/limitations in `docs/ANDROID_ORDINARY_HTTP_TRANSPORT.md`. It uses built-in Node HTTP/HTTPS, supports source-observed GET/POST/PUT/DELETE/PATCH, byte-oriented request and buffered response bodies, disabled redirects, first raw occurrence of duplicate response headers, normal 3xx/4xx/5xx response values, sanitized transport errors, AbortSignal request/response destruction, cleanup, and default 30-second connect/read-inactivity timeouts. It is private, unexported, and unwired from auth, session, conversation and streaming paths.

The private source is included in the internal archive and syntax-check list via Subagent 3's minimal package changes. The archive includes 23 package files plus root (24 TAR entries); the reported Ubuntu Node 24 artifact hashes are ZIP `eae4edc88de8a3a60099da18472b997ba4899da2dbd428f6b1298cb8ccc2a86b`, compressed TAR `a805dc49f6c99aac65415cbb8098fc3e5b48d622a38744531b7119366d460a59`, and decompressed TAR `ddb3b37d089383f024f0da173d01d3e35a9126fdac71c293e17bff419e406401`. Transport source SHA-256: `3003368ad4f3e043a388722ce29379c7108dfca2bd7652a04c4a8f448ad5a8d1`.

Round-4 verification is now closed by later shared-main CI, superseding the initial queued-job status in the subagent report: CI `46711389778` passed all nine Ubuntu/Windows/macOS × Node 22/24/26 jobs; the job listing shows all nine completed successfully. CI `47043323206` also passed all nine jobs after the guest-provider documentation update, with 233/233 tests, archive/manifest and installed CJS/ESM plus NodeNext TypeScript checks. CodeQL `47043323200` passed on commit `18459ff57bf6272bdbfb5da1b34bbe7de98da22e`. Current main at integration is `714c58adb348d05dc40c1d4d19cb6ba8e77d0d93`, a documentation/project-state-only `[skip ci]` commit after the verified `18459ff` snapshot. Do not claim that Node reproduces Android DNS/TLS/trust-store/proxy/agent/socket behavior exactly. NativeStreamingHTTPClient, credit-based streaming and OAuth Ktor remain separate and unimplemented.

### Integration documentation commit closeout — 2026-12-03

Coordinator integration records are committed directly to main: `04cc6d88ea02647ca5ea5ff80e217c66f195d758` (AI memory), `2e3cf0014ce70566f3a17ed7476f57f136f89db0` (continuation), `09d7915d202189e0499058f2007fedf7cd15451a` (TODO), `3bc99d8fbe0a03e5d110b7e6151f5d34c533424e` (session log), followed by the transport-doc verification addendum. These are documentation-only updates. The last code/package snapshot remains verified by CI `47043323206` and CodeQL `47043323200` on `18459ff57bf6272bdbfb5da1b34bbe7de98da22e`; no local coordinator checkout was available to run npm checks. Re-fetch latest main before any further edits.
