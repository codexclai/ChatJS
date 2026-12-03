# Android Guest Session and Accountless Conversation Protocol Trace

**Investigation:** ChatJS Subagent 1 — Android Guest Sessions and Authentication Source Investigation  
**Source build:** ChatGPT Android 1.2026.321 (version code 2632129), public package `com.openai.chatgpt`  
**Investigation date:** 2026-12-01  
**Status:** Source-backed local lifecycle; guest network protocol unresolved. No ChatJS guest-session implementation added.

## Executive result

The supplied Android build has a genuine logged-out anonymous session mode distinct from an authenticated account session and from Temporary Chat. The DEX evidence reconstructs the local SessionManager state machine, persisted metadata, startup/logout coordination, local unauthenticated-state reconciliation, guest-directory ownership and retirement cleanup.

It does **not** identify a guest-session create/refresh HTTP request, the origin of the guest identity values, a server-issued guest token/cookie, or a guest composer prepare/send request. Therefore the source evidence is not yet sufficient to implement a private Node.js guest protocol component. Adding a guessed `/backend-anon` request, inventing an identifier/token, or adapting the authenticated composer payload would be incorrect.

## Source identity and reproducibility

The supplied Project Sources XAPK was re-read and hash-checked:

| Artifact | SHA-256 |
| --- | --- |
| `ChatGPT-Android.xapk` | `22923301cf5fdd01adb0334fcb98c1af9b6395cb1177926ee7b4c28295fb973d` |
| Extracted base APK | `312b1d843d326a4c92f52e34ba394b9899d16cb23b3411c851ffeba7ebce3d3c` |
| `classes.dex` | `ba3ad33e7341f5c63febca8cfe9c53697f0c58f30fcf919361c0d14f61d5f89c` |
| `classes2.dex` | `aae7493e3716d33b94af3c707acfd201fe0e8bbf3a34e56ad06d0e67af0a490a` |
| `classes7.dex` | `e6ce742a0ed16dcd24d839631066e1826edf61c55336869599671e7fc424c46e` |
| decompressed `chatgpt_services.valdimodule` | `f35889b1dcb63568449f6b9be0a122edbcf3ab50269763aa500f3b3dd2b43376` |
| decompressed `oai_platform_services.valdimodule` | `c4ee8a32796663a307d638c811d6867e4a3c8cb73832fba5def78b5ba317547e` |

All 111 Valdi modules were decompressed for a focused guest/anonymous/temporary-chat/route-string scan. No `/backend-anon` string was present in any of those modules. This is a bounded negative result for those compiled modules, not proof that no guest service exists elsewhere in DEX/native/injected code. No Android app execution, account login, permission prompt, guest creation, or network request was performed.

## 1. Local session state and serialized metadata

### Session state enum — high confidence

DEX `classes.dex` contains `Lvr71`, an enum with exactly:

- `Unauthenticated`
- `AnonymousSession`
- `LoggedInSession`

This is direct evidence that logged-out anonymous mode is a separate session state, not simply a boolean overlay on an authenticated session.

### Persisted metadata — high confidence for field names/types; low for server provenance

`Lov31` is the serialized session metadata model. Generated serializer `Lmv31` declares these fields in order:

| Field | Recovered type | What is established |
| --- | --- | --- |
| `userId` | string | Persisted metadata field; origin/meaning is not proven |
| `isAnonymous` | boolean | Anonymous-state marker |
| `authSessionId` | string | Persisted auth-session field |
| `anonymousSessionId` | string | Persisted anonymous-session field; server-issued vs locally generated is unknown |
| `retiredGuestSessionIds` | set | IDs retained for retirement/cleanup |
| `legacyGuestPreferencesOwnerId` | string | Legacy preference ownership metadata |
| `guestPreferencesInitialized` | boolean | Local initialization marker |
| `deniedLegacyFileDirectories` | set | Local file-directory ownership/denial metadata |
| `pendingReplacement` | nested `Llv31` | Nested replacement record; three strings and one boolean, semantics not recovered |

The field names are not evidence that `userId` or `anonymousSessionId` is a service-issued identity or bearer credential. No response DTO or server provenance was recovered for either.

## 2. Startup, refresh, logout and retirement

### Initial startup — high confidence for local orchestration

The root startup coroutine in `Lma11` (logger tag `RootViewModel`) first tries the separate install-referrer/account-selector flow:

`Lma11` → `Los8.f` → `Lpjk0` → `Lgkk0` (`LoginGraphManager`, `AccountSelector`).

After that distinct attempt, the root coroutine invokes the anonymous fallback:

`Lma11` → `Lgs31.b` → `Lau31.G` (`SessionManager`).

Do not label the install-referrer AccountSelector operation as guest creation.

### SessionManager local transition — high confidence

`Lau31.G` acquires the `Lmgo0` coroutine mutex, invokes `Llzx.n` / `Lwk8` local session/model/feature eligibility logic, reads the current session context and enters `Lau31.E`. The inspected `Lwk8` and `Lau31.E` method bodies perform local selection, state reconciliation and persisted `Lvv31` DataStore updates. They do not expose a concrete HTTP client, request builder, or guest-create URL.

The manager has separately injected local state, auth storage/repository and feature-evaluation dependencies:

- `Lvv31`: session DataStore/state persistence.
- `Lcn8`: AuthStorage.
- `Lsk8`: AuthRepository.
- `Lof70`: Statsig/experimentation interface, implemented by `Lmx71` and `Lbu70`; **not** an auth/session provider.

The post-logout restart path is distinct:

`Lau31.F` → feature evaluation via `Lof70.G` → `Lau31.E`.

The local state transition is protected by the manager mutex. This proves serialized local coordination, not a network transaction or a server session creation.

### Unauthenticated refresh — high confidence for the observed method path

The startup coroutine `Lis31` has an error path logged as “Failed to refresh the unauthenticated session”. The traced branch reads the current local snapshot via `Llzx.u`, wraps it in `Lal8`, then invokes `Lau31.u`. `Lau31.u` derives a local state and delegates to `Lau31.E` / `Lau31.r`; the inspected method body contains no URL, HTTP client or request builder.

Consequently, the log phrase “refresh” must not be interpreted as evidence of an HTTP refresh endpoint. It describes the local unauthenticated-session state refresh path that was inspected. A remote refresh may exist in an untraced injected dependency, but has not been found.

### Logout, unsupported guest and cleanup — high confidence for local behavior

- `Lis31` handles a guest session the app cannot support via `Lau31.q`; it has a “Failed to log out unsupported guest session” error path.
- `Lau31.F` is the separate post-logout anonymous-start path.
- `Ldrk0` (`LogoutCleanupCoordinator`) coordinates retired authenticated and retired guest storage cleanup through `Lsk8`, `Lvv31` and `Lgv31`.
- `Lgv31` (`SessionStorageCleanupImpl`) enumerates the local `sessions/` directory, tracks ownership, recognizes `guest-` entries, consumes retired/denied sets and removes retired guest storage.
- The guest storage helper validates that a guest ID is one path segment before resolving it under `sessions/guest-`.
- `Lxzp0` composes a `sessions/guest-` directory name using two opaque string values and a hyphen. The values' source, entropy, generation, persistence, rotation and relationship to the server are unresolved.

The DEX also contains logout reason enum values including `ANONYMOUS_LOGIN_NOT_SUPPORTED`, `CONVERSATION_FORCE_LOGIN` and `EXPIRED_SESSION_KEY`. These are reason identifiers, not a decoded guest HTTP response or proof of the exact policy/trigger. Guest expiry timing, remote revocation and server retirement are not established.

## 2A. Injected service/provider boundary follow-up — 2026-12-01

This pass reconciles the already-decoded SessionManager call graph with the separately documented Android Valdi/native HTTP registration. It does not establish a remote guest service or a request.

### What the injected boundary currently proves

- The concrete local manager path is `Lgs31.b → Lau31.G`. The inspected `Lau31.G` coroutine acquires `Lmgo0`, calls `Llzx.n / Lwk8` for local model/feature/session eligibility, then enters the manager's `Lau31.E` state transition and `Lvv31` persistence path.
- The currently identified `Lau31` collaborators are `Lvv31` (session DataStore/state), `Lcn8` (AuthStorage), `Lsk8` (AuthRepository), and `Lof70` (Statsig/experimentation). None is established as a guest HTTP client. In particular, `Lof70` is not a service-provider candidate: its known implementation is `Lmx71` / `Lbu70` feature evaluation.
- `Lsk8` participates in a separate credential-backed `Lau31.n` path reached from `Lks31.c` / AuthSession. The traced `Ldt31` / `Ld7x` work uses DPoP and credential refresh. No evidence connects that path to the anonymous fallback or to guest identity issuance.
- `Lxzp0` is a local storage-path composer. It reads two opaque string values through the observed `Lks31` / `Lxk8` value path and joins them with a hyphen beneath `sessions/guest-`. The producer of either value, the writes that populate them, and their relation to any response remain untraced.
- The generic Valdi HTTP bootstrap is separately known: `Lb6.a()` registers module factories from Android Context; `Lbqd1` builds the `Luhs` HTTP/HTTPS router and installs the request manager through `NativeBridge.setRuntimeManagerRequestManager`. The native manager and Java HTTP workers are transport infrastructure. No call edge from `Lau31`, `Lgs31`, or `Lxzp0` to a guest request through this bridge has been demonstrated. Do not promote the generic bridge into the missing guest provider.

### Candidate paths ruled out as the guest create/send implementation

| Candidate | Source-backed attribution | Why it is not the missing guest protocol |
| --- | --- | --- |
| `Lof70` | Statsig/experiment interface; `Lmx71` and `Lbu70` implementations | Feature/config evaluation, not an HTTP session service |
| `Lvv31` | Session DataStore | Local metadata persistence, not remote identity issuance |
| `Lcn8` / `Lsk8` | AuthStorage / AuthRepository | Credential-backed account auth dependencies; the traced DPoP refresh branch is separate from guest fallback |
| `Lr10` / `Lqz8` | Local anonymous-session profile descriptor passed to QrLoginApi | Observed routes are QR sign-in/review operations, not guest creation or composer send |
| `Lx4k0` / `Lcl00` | LocationCookieInitializer during `locationPermissionCookieSettings` | Owns the tempting `/backend-anon/f/conversation*` constants; not a proven message composer |
| `ChatGPTDirectResponseClient` | Authenticated Valdi conversation client | Requires account access token and account ID; guest parity is not established |
| `Lbqd1` / native HTTP manager | Generic Valdi HTTP transport registration | No guest SessionManager callsite or guest request DTO is connected to it |

The scan of all 111 decompressed Valdi modules found no `/backend-anon` route string. This is only a bounded negative result for those modules; it does not rule out a DEX-defined, native, reflectively registered, or otherwise injected guest client.

### Exact missing link and next source evidence required

The missing edge is **the concrete provider/factory binding and implementation of any guest network collaborator used by the `Lau31` SessionManager path**, followed by the first method that builds a request and invokes a transport. The existing trace identifies local collaborators but not a guest HTTP dependency, its constructor parameter/field, its DI registration, or a concrete call from `Lau31.G` / `Lau31.E` into such a service. If the actual manager has no such collaborator, the next step is to establish that from its complete constructor, generated provider/factory graph, and all method callsites—not infer that remote creation exists.

For identity provenance, follow the definitions, constructor callsites, and writes for both opaque `Lxk8` strings and the corresponding `Lks31` state values until a local generator or remote response serializer is identified. The current path-building use does not classify either value.

For composer behavior, identify the guest-specific ViewModel/client injection and its prepare/send caller independently of the location-cookie initializer and the authenticated direct-response client. Only then can the request DTO, response DTO, attachment handling, stream worker and terminal behavior be attributed.

**Confidence:** high for the local SessionManager path and the exclusions in the table; unknown for whether a distinct remote guest service exists, where it is registered, and whether guest streaming shares the authenticated worker. No endpoint, identity type, request schema, replacement rule or runtime helper is inferred from this boundary.

## 3. Endpoint and request attribution

### Anonymous root configuration — high confidence, not a request

- `Lp6t` declares `https://android.chat.openai.com/backend-api/` and `https://android.chat.openai.com/backend-anon/`.
- `Lvwo0` includes both roots in the global network configuration.
- `Lyzo0` accepts relative paths under both `/backend-api` and `/backend-anon`.

These establish that the app configures an anonymous backend root and permits the path family. They do not identify a create/refresh request.

### The tempting `/backend-anon/f/conversation*` constants — high confidence misattribution correction

`classes2.dex` contains:

- `/backend-anon/f/conversation`
- `/backend-anon/f/conversation/prepare`
- `/backend-api/f/conversation`
- `/backend-api/f/conversation/prepare`

The observed owner is `Lx4k0`, tagged `LocationCookieInitializer`. Its caller processes remote-user-settings `locationPermissionCookieSettings` and invokes the location-cookie initialization flow through `Lcl00`; it uses the lower-level `Lgnw` request interface and `Lpmw` request model.

Therefore these route strings are **not** evidence of guest composer endpoints. Their exact request purpose/DTOs are not decoded here either. Keep this attribution separate from the actual conversation composer.

### Guest create/refresh HTTP contract — unresolved

No guest-session request builder or HTTP callsite has been identified. Exact endpoint, HTTP method, headers, request DTO, response DTO, cookie/token behavior, refresh/expiry rules and failure mapping are all unknown.

No implementation is justified from the global root or the location-cookie constants.

## 4. Guest composer and authenticated composer

### Authenticated conversation client — high confidence

The decompressed `chatgpt_services.valdimodule` contains `ChatGPTDirectResponseClient.js` and `ChatGPTConversationTransportAdapter`. Its client path uses:

- `accessToken` to construct `Authorization: Bearer ...`.
- `activeAccount.accountId` to construct `ChatGPT-Account-Id`.
- `POST` and the authenticated `/backend-api/f/conversation` path.
- A `prepare` → `send` → `streamResponse` lifecycle, with model/parent-message resolution, attachments, conversation metadata and first-party integrity gating.
- The explicit error “This ChatGPT account requires a first-party device integrity provider before sending messages.”
- The authenticated response path uses the shipped streaming/SSE worker and conversation-event decoder.

This is an authenticated-account request path. It is not proof that the guest path reuses the same DTO, endpoint, headers or stream protocol. The source module does not expose a guest branch or `/backend-anon` path.

### Guest composer prepare/send — unresolved

The actual guest composer client, method callsites, route selection, request DTO, response DTO, guest identity/header/cookie requirements and attachment policy have not been recovered. The authenticated request body must not be reused as a guessed guest schema.

### Guest streaming — unresolved

The authenticated conversation client has an SSE stream lifecycle, resume/handoff behavior and product event decoder. No guest-specific stream path, authentication mode, event schema or resume behavior has been traced. There is insufficient evidence to say guest streaming uses the same protocol or a distinct one.

## 5. Guest sessions versus Temporary Chat

The three concepts must remain separate:

1. **Logged-out guest:** `Lvr71.AnonymousSession`, managed by `Lau31`, with `isAnonymous`, `anonymousSessionId`, guest directory ownership and retirement metadata.
2. **Authenticated account:** `Lvr71.LoggedInSession`, separate AuthSession/AuthRepository/CredentialsRepository and bearer/DPoP credential machinery.
3. **Temporary Chat:** a conversation mode inside the ChatGPT UI/client. The DEX contains `TemporaryChatChildViewModel`, `TemporaryChat`, `isTemporaryChat`, `is_temporary_conversation`, `temporary_chat`, personalization and save flows. The authenticated conversation/history module also contains `is_temporary` / `is_temporary_chat` metadata and `history_and_training_disabled`.

Temporary Chat's per-conversation flags and UI lifecycle do not turn it into the logged-out `AnonymousSession` state. Conversely, the existence of the guest session enum does not establish Temporary Chat behavior. Exact Temporary Chat server payload semantics are outside this guest-protocol slice.

## 6. Prerequisites and security boundaries

**Observed prerequisites/dependencies:**

- Android root startup and SessionManager construction.
- Local coroutine mutex and DataStore-backed session state.
- Feature/configuration evaluation through Statsig.
- AuthStorage/AuthRepository and logout cleanup coordination are injected around the manager, although the guest fallback is not proven to use credential-backed token refresh.
- The app configures separate `backend-api` and `backend-anon` roots.
- The authenticated composer has account-scoped bearer/account headers and may require a first-party device-integrity provider.

**Unknown prerequisites:**

- Region/rollout/feature gates for guest creation and support.
- Whether a server-issued guest token, cookie, opaque ID, installation binding or combination is used.
- Host/device attestation or other anti-abuse requirements for guest requests.
- Exact guest entitlement/feature restrictions and conversation limits.
- Whether guest composer requires a first-party host feature unavailable to a portable Node.js host.

ChatJS must not create an anonymous identity itself, spoof a package name, borrow account credentials, fabricate a cookie/token, bypass integrity, or silently convert guest to authenticated state.

## 7. Source-backed schema and confidence summary

| Area | Evidence | Confidence | Implementation decision |
| --- | --- | --- | --- |
| Session enum | `Lvr71` | High | Documented; no runtime behavior |
| Persisted metadata field names/types | `Lov31` / `Lmv31` | High | No wire DTO inference |
| Startup/logout local orchestration | `Lma11`, `Lgs31`, `Lau31`, `Lis31` | High | No network implementation |
| Local unauthenticated refresh | `Lis31` → `Llzx.u` → `Lau31.u` | High | Not an HTTP refresh |
| Guest storage/retirement | `Lgv31`, `Lxzp0`, `Ldrk0` | High | Could model only after ID semantics known |
| Anonymous base URL/path acceptance | `Lp6t`, `Lvwo0`, `Lyzo0` | High | Not sufficient to send requests |
| `/backend-anon/f/conversation*` ownership | `Lx4k0` / `Lcl00` location-cookie path | High | Do not use as guest composer route |
| Authenticated composer request | `chatgpt_services` module | High | Already separately documented; not guest parity |
| Guest identity issuance/provenance | No request/response owner found | Unknown | Blocked |
| Guest create/refresh HTTP schema | No builder/DTO found | Unknown | Blocked |
| Guest composer prepare/send schema | No guest client found | Unknown | Blocked |
| Guest stream/event protocol | No guest stream path found | Unknown | Blocked |
| Temporary Chat distinction | DEX UI/model markers + authenticated history metadata | High for separation | Do not conflate |

## 8. Exact unresolved evidence required to proceed

1. The concrete guest-session service/client owner injected into or called by `SessionManager`, including its constructor/provider binding and actual callsites.
2. The method that obtains the two opaque `Lxk8` values and the `Lks31` state values used in `sessions/guest-*`; determine whether values are generated locally or received from a server, without assuming UUID/token semantics.
3. A concrete request builder and transport invocation for guest creation, plus the exact serialized body/headers and response DTO/serializer.
4. The actual remote refresh/replacement callsite, expiry trigger, response mapping, rotation and server/local retirement ordering.
5. The guest composer ViewModel/client callsites for prepare/send, independently of `LocationCookieInitializer`; exact route, method, body, response and identity propagation.
6. The guest streaming selection branch and whether it consumes the authenticated SSE worker/event decoder or a distinct transport/protocol.
7. Exact server/feature/region/entitlement/host prerequisites and failure/force-login handling.
8. The Temporary Chat request metadata serializer only if required to prove its wire distinction; current evidence is already sufficient not to conflate it with guest sessions.

## 9. Implementation gate

**No guest-session runtime component was added.** There is no complete, source-backed request/response protocol to encode or independently test. Implementing a DTO, route descriptor, credential generator, session identity or network operation now would require guessing.

The existing ChatJS runtime remains without a real ChatGPT guest session or conversation connection. Continue method-level source tracing at the injected guest service/provider boundary and composer guest caller. Keep authenticated account LoginAuth schemas, Subagent 4 transport work, Temporary Chat, and this guest protocol investigation separate.

---


## 2B. Runtime/provider registration boundary audit — 2026-12-03

This follow-up compared the guest call graph with the detailed Valdi/native HTTP bootstrap trace. It narrows the infrastructure boundary but does not recover a guest service implementation.

### Generic runtime injection is not a guest-service binding

The Android transport trace establishes this generic bootstrap sequence:

1. `Lb6.a()` obtains the Android application Context and calls `ModuleFactoryRegistry.registerModuleFactoriesFromContext(Context)`.
2. `Lb6.a()` constructs the Valdi runtime owner `Lbqd1`.
3. `Lbqd1` constructs a `Luhs` HTTPRequestManager router and registers HTTP/HTTPS scheme handlers through `Lshs` entries.
4. `Lbqd1` passes that router to native `NativeBridge.setRuntimeManagerRequestManager(long,Object)` for the runtime handle.
5. A separate `ModuleFactoriesProvider.createModuleFactories(Object)` / CppProxy registration surface exists, but its native factory lookup and complete provider ownership are not resolved. The stripped native `HTTPRequestManagerModuleFactory` implementation remains opaque.

These methods establish that the Valdi runtime can receive a generic request manager and module factories. They do **not** identify a guest-session provider, bind a service into `Lau31`, or show a guest request flowing through `Luhs`, `NativeHTTPClient`, or `NativeStreamingHTTPClient`. No call edge from `Lgs31.b`, `Lau31.G/E/u`, or `Lxzp0` to the generic manager registration has been demonstrated. The ordinary HTTP transport trace is therefore infrastructure evidence only.

### SessionManager provider remains unresolved

The recovered `Lau31` collaborators remain `Lvv31` (session DataStore), `Lcn8` (AuthStorage), `Lsk8` (AuthRepository), and `Lof70` (Statsig/experimentation). The credential-backed `Lau31.n` / `Ldt31` / `Ld7x` branch reached from `Lks31.c` is account AuthSession/DPoP refresh, not proven anonymous-session creation. The complete constructor/provider binding and all dynamically supplied collaborators/callbacks are not yet resolved, so the current evidence does not prove that no additional guest dependency exists.

The exact missing edge is the concrete object or generated/native provider closure that supplies any guest network collaborator to the SessionManager or guest coordinator, followed by its first method that constructs a request and invokes a transport. The generic Valdi runtime setter is not that edge. To close this question, obtain the full `Lau31` constructor field/parameter mapping, its generated DI/provider factory and all constructor callsites, then follow any candidate collaborator to a request builder and transport call. If the full graph contains no such dependency, document that complete negative call-graph result rather than inferring a remote create operation.

### Opaque identity values remain unclassified

`Lxzp0` still only proves local path composition beneath `sessions/guest-`: two opaque strings are combined with a hyphen using the observed `Lks31` state and `Lxk8` value record. The DEX findings do not show the producers or writes for either string, whether they are generated locally or received remotely, or any mapping to a response serializer. Their format, entropy, persistence and rotation are unknown. No UUID, token, cookie, device identifier or server-issued identity label is justified.

### Guest composer and stream selection remain separate unknowns

No guest-specific ViewModel/client injection or guest prepare/send callsite has been connected to a request builder. The 111-module no-`/backend-anon` scan is still a bounded negative result, not proof that DEX/native/dynamic injection cannot host a guest client. The `/backend-anon/f/conversation*` constants remain attributed to `LocationCookieInitializer`; the authenticated `ChatGPTDirectResponseClient` remains account-scoped. Neither supplies guest DTOs or route selection. There is still no evidence that guest streaming selects the authenticated SSE worker, nor evidence of a distinct guest stream protocol.

### Prerequisites, replacement ordering and implementation gate

Region/rollout/feature gates, entitlement restrictions, host integrity requirements, server expiry, retry/rotation, server retirement, and server/local replacement ordering remain unknown. The local `pendingReplacement` metadata field and retired-ID set do not reveal the wire protocol or transaction ordering. No pure helper or schema is source-complete, so no runtime code or tests were added.

**Confidence:** high that the traced SessionManager operations and the Valdi request-manager bootstrap are separate proven paths; high for the known local collaborators and the candidate exclusions; unknown for an additional dynamically injected guest service, opaque-value provenance, remote replacement, guest composer DTOs, and guest streaming selection. This is a static-evidence reconciliation only: no new APK extraction, Android execution, login, Play Integrity exchange, or network request was performed.
