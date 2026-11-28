# Android Native HTTP Manager Trace

**IDENTITY: ChatJS Subagent 4 — Android Protocol, Networking and Testing Engineer.**  
**Investigation date:** 2026-11-29  
**Source build:** ChatGPT Android 1.2026.321 (version code 2632129), package `com.openai.chatgpt`.

## Result

The investigation advances the transport trace from a generic injected interface to a specific **Valdi/Djinni C++ ↔ Java JNI proxy boundary**. It does **not** identify the concrete Android HTTP engine or fully reconstruct the native manager's runtime injection, request/response conversion, or streaming lifecycle.

The available evidence rejects several unsupported assumptions:

- Java `HTTPRequestManager` is abstract for ordinary requests and is not the implementation.
- `HTTPRequestManager$CppProxy` delegates to native JNI entry points; it does not implement sockets or an HTTP stack in Java.
- The ARM64 library retains Valdi/Djinni factory and proxy type names, but its stripped internal C++ symbols do not expose the concrete manager implementation.
- Packaged Ktor/OkHttp classes, including `OkHttpEngineContainer`, do not prove that Valdi's manager uses OkHttp.
- The OAuth refresh path's injected Ktor `HttpClient` remains a separately traced transport boundary. No shared engine or shared client instance has been demonstrated.

No ChatJS transport component was added. The unresolved behavior is material to correctness, so an implementation would currently be guesswork.

## Source integrity and extraction

The investigation used the supplied local XAPK and its ARM64 split; no third-party source package or credential material was added to Git.

| Artifact | Size | SHA-256 |
| --- | ---: | --- |
| `ChatGPT-Android.xapk` | 123,574,190 bytes | `22923301cf5fdd01adb0334fcb98c1af9b6395cb1177926ee7b4c28295fb973d` |
| `com.openai.chatgpt.apk` (base) | 104,144,349 bytes | `312b1d843d326a4c92f52e34ba394b9899d16cb23b3411c851ffeba7ebce3d3c` |
| `config.arm64_v8a.apk` | 18,043,955 bytes | `7461cc2fb0a1ff52957ac873ecf43790def73a30e057f8395d7c92dabcda3121` |
| `assets/valdi_http.valdimodule` | 8,941 bytes | `0fd4586ae51cce8d3c4aa1011e43df0fabf3856cfdfe57aa8a9f53c99e4a7c70` |
| `assets/oai_authentication_session.valdimodule` | 19,789 bytes | `a3b7765647294591c4a4ec47daeed4db47aa740c48e7bb8e6f380610895032e8` |
| `classes.dex` | 9,671,116 bytes | `ba3ad33e7341f5c63febca8cfe9c53697f0c58f30fcf919361c0d14f61d5f89c` |
| `classes2.dex` | 9,475,272 bytes | `aae7493e3716d33b94af3c707acfd201fe0e8bbf3a34e56ad06d0e67af0a490a` |
| `classes8.dex` | 8,651,128 bytes | `e678fd49b6bb24c674ce2f775bfb4c9c1bc2d2040cc7f280fa99800b77c35897` |
| `lib/arm64-v8a/libopenai_xplat_export.so` | 8,817,776 bytes | `938cee4f9e128d5a5ae72b15903242482d4a825b6cf68d6718be40aeb6fc965a` |

The ARM64 library is an ELF64 AArch64 shared object, Android 24 target, built with NDK r28c, and marked stripped. The decompressed Valdi HTTP module was 27,524 bytes.

## A. Valdi module imports and registration

### Valdi-side module boundary

The compressed `valdi_http.valdimodule` includes the `StreamingHTTPClient` module. Its import inventory includes `./HTTPURL` and `./NativeStreamingHTTPClient`; the lifecycle names include `start`, `cancel`, `onResponse`, `onData`, `onComplete`, `perform`, `post`, `head`, and `startStreamingRequest`. Request-side values include `baseUrl`, `resolveHTTPURL`, `pathOrUrl`, `method`, `body`, `headers`, and `statusCode`.

The same module contains `ServerSentEventParser` and `ServerSentEventClient`. The latter uses `StreamingHTTPClient`, requests `text/event-stream`, and uses `Accept`, `Cache-Control: no-cache`, and `Last-Event-ID`. This is an SSE client layered over the streaming client; it is not evidence for the underlying network engine.

The previously traced `oai_authentication_session` module imports `valdi_http/src/HTTPClient`. Its `OAIBearerAPIService` captures an injected client and dispatches through it. That wrapper remains an adapter, not the concrete HTTP implementation. Ordinary and streaming HTTP capabilities must not be collapsed merely because both are exposed through the Valdi HTTP namespace.

### Java/Valdi registration evidence

In `classes2.dex`:

- `com.snap.valdi.modules.ModuleFactoryRegistry` exposes `registerModuleFactoriesFromContext(Context)`, `registerModuleFactory(Function0)`, `registerModuleFactoryForClass(Class)`, and native `nativeRegister(Object)`.
- `com.snap.valdi.modules.http.StreamingHTTPClientNativeModuleFactoryImpl` extends obfuscated factory base `Lboo0`; `onLoadModule()` returns an obfuscated module-factory object (`Laoo0`).
- `com.snapchat.client.valdi_core.ModuleFactoriesProvider` declares `createModuleFactories(Object): ArrayList`; its `CppProxy` delegates to `native_createModuleFactories`.
- `com.snapchat.client.valdi.NativeBridge` declares `registerModuleFactoriesProvider(long, Object)`.

These types establish a Valdi module-factory/provider registration path and a Context-based factory registration entry point. They do **not** establish which application/runtime owner creates the concrete HTTP manager, what object is passed as the opaque provider context, or how the manager is bound to `NativeHTTPClient` and `NativeStreamingHTTPClient`.

### Manager abstraction and CppProxy

The Java class `com.snapchat.client.valdi_core.HTTPRequestManager` has:

- abstract `performRequest(HTTPRequest, HTTPRequestManagerCompletion): Cancelable`;
- a concrete default `performStreamingRequest(HTTPStreamingRequest, HTTPStreamingRequestListener): HTTPStreamingRequestHandle` whose body returns `null`.

The default streaming method is not a working transport.

`HTTPRequestManager$CppProxy` extends that class. Its constructor accepts a native pointer (`long`), registers the native reference with `NativeObjectManager`, and tracks destruction with an `AtomicBoolean`. Its Java overrides delegate to:

- `native_performRequest(long, HTTPRequest, HTTPRequestManagerCompletion): Cancelable`;
- `native_performStreamingRequest(long, HTTPStreamingRequest, HTTPStreamingRequestListener): HTTPStreamingRequestHandle`.

The Java proxy therefore forwards to a native object. It does not select OkHttp, Cronet, `HttpURLConnection`, Ktor, or a socket implementation in its own method body.

## B. ARM64 JNI and native C++ boundary

The supplied `libopenai_xplat_export.so` exports these exact JNI entry points:

- `Java_com_snapchat_client_valdi_1core_HTTPRequestManager_00024CppProxy_nativeDestroy`
- `Java_com_snapchat_client_valdi_1core_HTTPRequestManager_00024CppProxy_native_1performRequest`
- `Java_com_snapchat_client_valdi_1core_HTTPRequestManager_00024CppProxy_native_1performStreamingRequest`
- `Java_com_snapchat_client_valdi_1core_HTTPRequestManagerCompletion_00024CppProxy_native_1onComplete`
- `Java_com_snapchat_client_valdi_1core_HTTPRequestManagerCompletion_00024CppProxy_native_1onFail`
- `Java_com_snapchat_client_valdi_1core_HTTPStreamingRequestHandle_00024CppProxy_nativeDestroy`
- `Java_com_snapchat_client_valdi_1core_HTTPStreamingRequestHandle_00024CppProxy_native_1cancel`
- `Java_com_snapchat_client_valdi_1core_HTTPStreamingRequestHandle_00024CppProxy_native_1requestBytes`
- `Java_com_snapchat_client_valdi_1core_HTTPStreamingRequestHandle_00024CppProxy_native_1write`
- `Java_com_snapchat_client_valdi_1core_HTTPStreamingRequestListener_00024CppProxy_native_1onResponse`
- `Java_com_snapchat_client_valdi_1core_HTTPStreamingRequestListener_00024CppProxy_native_1onData`
- `Java_com_snapchat_client_valdi_1core_HTTPStreamingRequestListener_00024CppProxy_native_1onUploadReady`
- `Java_com_snapchat_client_valdi_1core_HTTPStreamingRequestListener_00024CppProxy_native_1onUploadStopped`
- `Java_com_snapchat_client_valdi_1core_HTTPStreamingRequestListener_00024CppProxy_native_1onComplete`
- `Java_com_snapchat_client_valdi_1core_HTTPStreamingRequestListener_00024CppProxy_native_1onError`
- `Java_com_snapchat_client_valdi_core_ModuleFactoriesProvider_00024CppProxy_native_1createModuleFactories`

The native string table retains these C++ type names:

- `Valdi::HTTPRequestManagerModuleFactory`;
- `snap::valdi_core::HTTPRequestManager`;
- `djinni_generated_client::valdi_core::NativeHTTPRequestManager::JavaProxy`;
- `djinni_generated_client::valdi_core::NativeModuleFactoriesProvider::JavaProxy`;
- `snap::valdi_core::ModuleFactoriesProvider`;
- Valdi streaming handle/listener and completion wrapper types.

This is consistent with a Valdi C++ manager/factory and Djinni Java-proxy boundary. It does not identify the concrete Android network engine. The library is stripped; internal C++ implementation symbols/source are not available in the inspected artifact. The available host `objdump` also lacks AArch64 disassembly support, so no machine-code call graph beyond the exported JNI symbol table is claimed.

## C. Request/response contract evidence

### Ordinary request

The DEX-defined `com.snapchat.client.valdi_core.HTTPRequest` has constructor:

```java
HTTPRequest(String url, String method, Object headers, byte[] body, int priority)
```

Its fields/getters are:

| Field | DEX type |
| --- | --- |
| `url` | `String` |
| `method` | `String` |
| `headers` | `Object` |
| `body` | `byte[]` |
| `priority` | `int` |

The byte-array type establishes that the manager boundary accepts already-materialized bytes for this request object. It does not establish who owns/releases the array, whether it is copied, whether it is immutable during the request, or which string encoding the caller used. The headers field's declared Java type is `Object`; the observed `HTTPHeader{name=` string is not enough to infer the full collection shape or duplicate-header behavior.

### Completion and response

`HTTPRequestManagerCompletion` declares `onComplete(HTTPResponse)` and `onFail(String)`. The DEX includes a `HTTPResponse{statusCode=` toString prefix and a reference to the `HTTPResponse` type, but this inspection did not recover a complete response DTO field definition. Response-body type/ownership, response headers, status normalization, redirect exposure, and mapping between native errors and `onFail(String)` remain unresolved. A status-code string is not a complete response schema.

### Streaming request/response

The manager signature is:

```java
performStreamingRequest(HTTPStreamingRequest, HTTPStreamingRequestListener)
  -> HTTPStreamingRequestHandle
```

The listener surface is `onResponse(HTTPStreamingResponse)`, `onData(byte[])`, `onComplete()`, `onError(String)`, `onUploadReady(int)`, and `onUploadStopped()`. The handle surface is `cancel()`, `requestBytes(int)`, and `write(byte[], boolean)`.

The inspected DEX references `HTTPStreamingRequest` and `HTTPStreamingResponse` in these signatures, but the complete field-level DTO contracts were not recovered. The `NativeStreamingHTTPRequest` marshalling interface exposes `cancel()` and `pushToMarshaller(ValdiMarshaller)`; that interface alone does not supply the missing manager request/response schemas.

## D. Streaming, upload, cancellation and callback semantics

Only method existence and Java/JNI signatures are verified. The following semantics remain **unknown**, not implied by method names:

- whether `requestBytes(int)` is a byte-credit count, read-size hint, cumulative offset, or another demand signal;
- whether demand is one-shot or replenishable, and how it couples to `onData(byte[])`;
- whether `onData` buffers are copied, borrowed, pooled, or valid only during callback execution;
- whether `onUploadReady(int)` is byte capacity, chunk size, writable-state marker, or another quantity;
- what the boolean in `write(byte[], boolean)` means;
- whether writes can be partial, whether remainders must be retried, and whether writes are queued or backpressured;
- whether `onUploadStopped` is informational, a request for the caller to stop, or terminal upload state;
- ordering/serialization guarantees among `onResponse`, data, upload callbacks, and terminal callbacks;
- whether `onComplete` and `onError` are mutually exclusive and exactly-once;
- whether cancellation synchronously suppresses callbacks, races with in-flight callbacks, or waits for cleanup;
- how native manager destruction interacts with outstanding handles and callbacks;
- how exceptions, platform/network failures, and cancellation map into `onFail(String)` / `onError(String)`.

The exported JNI methods prove cross-language call points, not their state machine. No callback order, byte unit, boolean meaning, terminal guarantee, or cancellation guarantee is inferred.

## E. Transport configuration and Ktor separation

The Android package contains Ktor and OkHttp-related classes, including `OkHttpEngineContainer` and `createOkHttpClient(HttpTimeoutConfig)`. The OAuth refresh path separately uses an injected Ktor `HttpClient`, as documented in the DPoP/OAuth findings.

No evidence in this trace links that Ktor instance or engine to the Valdi `HTTPRequestManagerModuleFactory` or `NativeHTTPClient` module. It is therefore **not established** that Valdi uses OkHttp, Cronet, `HttpURLConnection`, Ktor, or a custom native engine.

No source evidence was recovered for Valdi manager redirect policy, TLS trust/pinning, proxy configuration, connect/read/write/call timeouts, connection pooling, DNS behavior, response-body closure, or retry policy.

## Stopping point and next evidence needed

The trace stops where Valdi JS imports native HTTP capability modules; Java exposes factory/provider registration and a streaming module factory; Java `HTTPRequestManager` is bridged through `HTTPRequestManager$CppProxy`; ARM64 JNI exports forward manager and callback operations; and the native binary retains Valdi/Djinni type names but is stripped before the concrete platform engine can be identified.

To close the trace, obtain at least one of:

- a matching unstripped native library or usable native debug symbols/source map for this exact app build;
- a matching Valdi native source/build resolving `HTTPRequestManagerModuleFactory` and `NativeHTTPRequestManager`;
- the full app-host source/method trace showing the exact `ModuleFactoriesProvider` instance, its context argument, and the manager object it returns;
- reliable disassembly of the relevant DEX factory/provider methods and native C++ call graph, including the Java implementation or adapter actually registered.

Then trace request DTO conversion and the streaming state machine before designing any ChatJS transport.

## Implementation and verification decision

**No implementation was justified by this evidence.** The existing bearer-header policy helper remains a pure local policy helper and is not promoted into an HTTP client. No adapter, fake response, synthetic callback, or guessed stream backpressure was added.

Static package inspection only: no app install/launch, login, account, credential, Play Integrity exchange, or network request. No source artifacts were committed.

The repository had no local checkout in this session, and shell Git access previously failed because GitHub DNS was unavailable. Current-main CI run `46174954026` on `dedf64ce046d3402c0f750f515b241b90ddfe393` is **failing before tests**: `scripts/test-package-consumers.cjs:162` has `SyntaxError: Unexpected token ','` during lint syntax-check. Paired CodeQL run `46174953974` passed. This is a current-main verification blocker outside this native-transport documentation change; do not treat project check as green until repaired and rerun.
