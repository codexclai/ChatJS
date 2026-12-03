# Android Native HTTP Manager Trace

**IDENTITY: ChatJS Subagent 4 — Android Protocol, Networking and Testing Engineer.**  
**Investigation date:** 2026-11-29  
**Source build:** ChatGPT Android 1.2026.321 (version code 2632129), package `com.openai.chatgpt`.

## Result

The expanded DEX trace identifies the app-level Android transport as **Java `java.net.HttpURLConnection`** for the ordinary `NativeHTTPClient` manager path, the Valdi `NativeStreamingHTTPClient` module, and the separate `HTTPRequestManager` streaming-handle path. It also traces the Android application-context bootstrap, manager registration into the Valdi runtime, Java module factory and the main request/response conversion paths. The C++ `HTTPRequestManagerModuleFactory` implementation itself remains opaque because the shipped native library is stripped.

The available evidence rejects several unsupported assumptions:

- Java `HTTPRequestManager` is abstract, but the app supplies a concrete obfuscated Java subclass (`Luhs`) through the Valdi runtime manager setter.
- The ordinary manager adapter converts requests to a worker (`Lvqy`) that calls `URL.openConnection()` and `HttpURLConnection` directly.
- The Valdi `NativeStreamingHTTPClient` factory returns a Java module (`Lv781`) that creates `NativeStreamingHTTPRequest` workers (`Lh881`); these also use `HttpURLConnection` directly.
- The separate `HTTPRequestManager.performStreamingRequest` implementation (`Lg881`) also uses `HttpURLConnection`, with a byte-credit response reader and a separate upload-credit queue.
- No app-level `OkHttpClient` or Ktor `HttpClient` call appears in these traced methods. Android's platform implementation behind `HttpURLConnection` may vary by OS version; this does not establish a direct app-level OkHttp integration.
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
| `classes3.dex` | 8,497,620 bytes | `a43eb36ac99429790d5205e9796d88752b5bf0444de7df6eec1907a114063e37` |
| `classes4.dex` | 13,680,548 bytes | `a9fea19ad93d2d6e48bbb6605df2d538bdd8d01a54db30374d484369ce9c6643` |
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
- `Java_com_snapchat_client_valdi_1core_ModuleFactoriesProvider_00024CppProxy_native_1createModuleFactories`

The native string table retains these C++ type names:

- `Valdi::HTTPRequestManagerModuleFactory`;
- `snap::valdi_core::HTTPRequestManager`;
- `djinni_generated_client::valdi_core::NativeHTTPRequestManager::JavaProxy`;
- `djinni_generated_client::valdi_core::NativeModuleFactoriesProvider::JavaProxy`;
- `snap::valdi_core::ModuleFactoriesProvider`;
- Valdi streaming handle/listener and completion wrapper types.

The native library alone does not identify the concrete engine: its internal C++ implementation is stripped, and the available host `objdump` lacks AArch64 disassembly support. The expanded DEX trace below independently identifies the app-level Java transport as `HttpURLConnection` and traces the Java manager injection path. No C++ machine-code call graph or internal factory implementation is claimed.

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

The DTO shape alone does not establish ownership or mutation rules. The concrete ordinary adapter traced below retains the original body byte-array reference and copies the String-to-String header Map into a new HashMap. The `headers` field is declared as Object at the interface boundary; the concrete conversion path establishes the Map shape and its duplicate-header limitation.

### Completion and response

`HTTPRequestManagerCompletion` declares `onComplete(HTTPResponse)` and `onFail(String)`. The initial interface-only pass did not recover the response fields; the expanded DEX trace below resolves `HTTPResponse` as `statusCode:int`, `headers:Object`, and `body:byte[]`, and traces the concrete ordinary response conversion.

### Streaming request/response

The manager signature is:

```java
performStreamingRequest(HTTPStreamingRequest, HTTPStreamingRequestListener)
  -> HTTPStreamingRequestHandle
```

The listener surface is `onResponse(HTTPStreamingResponse)`, `onData(byte[])`, `onComplete()`, `onError(String)`, `onUploadReady(int)`, and `onUploadStopped()`. The handle surface is `cancel()`, `requestBytes(int)`, and `write(byte[], boolean)`.

The initial pass recovered only the streaming method signatures. The expanded DEX trace below resolves the `HTTPStreamingRequest`, `HTTPStreamingResponse` and `HTTPHeader` field schemas and distinguishes the manager streaming-handle path from the separate `NativeStreamingHTTPClient` module.

## D. Streaming, upload, cancellation and callback semantics

The expanded DEX trace resolves the following parts of the Java HTTPRequestManager streaming state machine:

- `requestBytes(int)` is positive byte-count download credit. Non-positive values are rejected; positive values are added to available credit.
- The response reader limits each read to available credit and its 8192-byte buffer, decrements credit by the actual read count, then queues `onData(byte[])`.
- `onUploadReady(int)` initially supplies 65,536 bytes of upload credit.
- `write(byte[], boolean)` checks byte credit, copies the array into an `Upload(bytes,end)` record and queues processing. The boolean is the record's `end` marker.
- The upload worker tracks cumulative bytes and validates the final total against the declared content length.
- The observed response callback path is `onResponse` followed by zero or more `onData` calls and a terminal `onComplete()` or `onError(String)` dispatch. Cancellation marks the handle closed, clears credits, detaches connection/stream references and schedules cleanup.

Still unresolved, and not to be inferred from method names:

- the exact final OutputStream write helper and every upload-credit replenishment transition;
- no Java DEX callsite for `onUploadStopped()` was located, despite the listener interface declaring it;
- whether the upload queue's terminal `end` marker always leads to an upload-stopped callback;
- exact exactly-once terminal callback guarantees and races between read/write workers, cancellation and callbacks;
- native manager destruction behavior with outstanding handles;
- the exact mapping of all platform failures into the callback error strings.

The exported JNI methods prove cross-language call points, not these remaining lifecycle guarantees.

## E. Transport configuration and Ktor separation

The Android package contains Ktor and OkHttp-related classes, including `OkHttpEngineContainer` and `createOkHttpClient(HttpTimeoutConfig)`. The OAuth refresh path separately uses an injected Ktor `HttpClient`, as documented in the DPoP/OAuth findings.

The expanded DEX trace below shows the app-level Valdi request paths call `URL.openConnection()` and `HttpURLConnection`. No direct app-level `OkHttpClient` or Ktor `HttpClient` call was found in those methods. Android's platform implementation behind `HttpURLConnection` may vary by OS; this does not prove a direct application OkHttp integration. The OAuth Ktor client remains separate.

The expanded DEX trace below resolves redirects as disabled on the three app-level paths, 30-second connect/read timeouts on ordinary requests, and no explicit timeout setters on the two streaming paths. No custom TLS, proxy or connection-pool configuration was found. Remaining body-close and platform-default caveats are recorded below.

## Stopping point and next evidence needed

The initial native-only trace stopped at the JNI/factory boundary. The expanded DEX trace below advances through application Context registration, the `Luhs` scheme router, native runtime-manager injection, ordinary `Lvqy` requests and the Java `NativeStreamingHTTPClient` module. The C++ factory's internal lookup remains hidden by stripping.

To finish the remaining native boundary, obtain a matching unstripped library/debug symbols or Valdi native source/build resolving `HTTPRequestManagerModuleFactory` and its lookup of the manager supplied by `NativeBridge.setRuntimeManagerRequestManager`. Continue with the unresolved streaming upload writer/re-credit path, `onUploadStopped`, terminal/cancellation races and ordinary response InputStream close. The Java DTOs, app-level engine and primary runtime injection are now traced.

Historical evidence requests from the initial JNI-only pass (superseded):

- a matching unstripped native library or usable native debug symbols/source map for this exact app build;
- a matching Valdi native source/build resolving `HTTPRequestManagerModuleFactory` and `NativeHTTPRequestManager`;
- the full app-host source/method trace showing the exact `ModuleFactoriesProvider` instance, its context argument, and the manager object it returns;
- reliable disassembly of the relevant DEX factory/provider methods and native C++ call graph, including the Java implementation or adapter actually registered.

Then trace request DTO conversion and the streaming state machine before designing any ChatJS transport.

## Implementation and verification decision

**No implementation was justified by this evidence.** The existing bearer-header policy helper remains a pure local policy helper and is not promoted into an HTTP client. No adapter, fake response, synthetic callback, or guessed stream backpressure was added.

Static package inspection only: no app install/launch, login, account, credential, Play Integrity exchange, or network request. No source artifacts were committed.

The repository had no local checkout in this session, and shell Git access previously failed because GitHub DNS was unavailable; therefore local `npm run check` could not be run. The final code-bearing snapshot `00a737e5410feba8039e932a45e68dd589d9494a` passes GitHub Actions CI run `46203130281` and CodeQL run `46203130260`. CI executed `npm run check`: 181/181 tests passed, 0 failed; the archive manifest/build and installed CommonJS/ESM parity passed; NodeNext TypeScript consumer checks passed with TypeScript 5.9.3. The downloaded CI artifact ZIP is SHA-256 `b914d007f407b9b98eff1ce9f4074131c527db51cd1cae88d7eaea8532eccbd5`; its contained `ChatJS.tar.gz` is SHA-256 `2449fccb1642a394955292959ee351ad6b13bd3d61e0f84c186bd40936fa87e5`. The TAR has 22 entries: the root directory plus 21 package files. The archive was extracted and inspected; it contains the expected ESM, CommonJS, TypeScript declaration and Android policy modules.



### ELF JNI symbol addresses

The following exported JNI symbols and sizes were verified with `readelf -Ws` against the exact ARM64 ELF above. Values are ELF virtual addresses in hexadecimal, not file offsets.

| JNI entry point (suffix abbreviated) | Value | Size |
| --- | ---: | ---: |
| `HTTPRequestManager$CppProxy.native_performRequest` | `0x77a824` | 500 |
| `HTTPRequestManager$CppProxy.native_performStreamingRequest` | `0x77aa88` | 560 |
| `HTTPRequestManagerCompletion$CppProxy.native_onComplete` | `0x77ad7c` | 416 |
| `HTTPRequestManagerCompletion$CppProxy.native_onFail` | `0x77af1c` | 40 |
| `HTTPStreamingRequestHandle$CppProxy.native_cancel` | `0x77b450` | 8 |
| `HTTPStreamingRequestHandle$CppProxy.native_requestBytes` | `0x77b400` | 20 |
| `HTTPStreamingRequestHandle$CppProxy.native_write` | `0x77b414` | 60 |
| `HTTPStreamingRequestListener$CppProxy.native_onResponse` | `0x77b478` | 408 |
| `HTTPStreamingRequestListener$CppProxy.native_onData` | `0x77b610` | 52 |
| `HTTPStreamingRequestListener$CppProxy.native_onUploadReady` | `0x77b644` | 12 |
| `HTTPStreamingRequestListener$CppProxy.native_onUploadStopped` | `0x77b650` | 8 |
| `HTTPStreamingRequestListener$CppProxy.native_onComplete` | `0x77b658` | 8 |
| `HTTPStreamingRequestListener$CppProxy.native_onError` | `0x77b660` | 36 |
| `ModuleFactoriesProvider$CppProxy.native_createModuleFactories` | `0x77bd84` | 292 |

`NativeBridge.setRuntimeManagerRequestManager(long,Object)` and `NativeBridge.registerModuleFactoriesProvider(long,Object)` are declared native in DEX and their names are retained in the ELF string table, but no corresponding exported JNI symbol was found in the dynamic symbol table. Their internal registration/dispatch path is therefore not claimed as an exported-symbol call graph.

## Expanded trace — concrete manager, module factories and Java transport

### A. Runtime/context wiring and module registration

The app bootstrap path is now traced to the following DEX methods:

1. Obfuscated bootstrap class `Lb6.a()` obtains the supplied Android `Context`, calls `Context.getApplicationContext()` and, where applicable, `ContextWrapper.getBaseContext()`, then calls `com.snap.valdi.modules.ModuleFactoryRegistry.registerModuleFactoriesFromContext(Context)`.
2. `Lb6.a()` constructs the Valdi runtime/view-manager owner `Lbqd1(Context, ...)`.
3. `Lbqd1.<init>` creates an `HTTPRequestManager` router (`Luhs`), creates a second `Luhs` manager instance, and adds two `Lshs` registrations to the router's `ArrayList`: scheme `http://` and scheme `https://`, both pointing to the second manager instance.
4. `Lbqd1.<init>` calls native `com.snapchat.client.valdi.NativeBridge.setRuntimeManagerRequestManager(long,Object)`, passing the runtime native handle and the router. This is the concrete Java-to-native injection point for the runtime's request manager.
5. `NativeBridge.registerModuleFactoriesProvider(long,Object)` is also a native method. The DEX exposes `ModuleFactoriesProvider.createModuleFactories(Object)` and its `CppProxy`; the ARM64 library retains `snap::valdi_core::ModuleFactoriesProvider` and `NativeModuleFactoriesProvider::JavaProxy` type names.

The ARM64 native library also retains `Valdi::HTTPRequestManagerModuleFactory` and `snap::valdi_core::HTTPRequestManager`. Together with the native runtime-manager setter, this ties the Java manager injection to the Valdi/C++ factory boundary. The exact C++ factory lookup/construction code is not recoverable from the stripped binary, so the internal pointer handoff from `setRuntimeManagerRequestManager` to the factory remains the stopping point.

### B. Ordinary NativeHTTPClient / HTTPRequestManager request path

The concrete Java manager is obfuscated class `Luhs`, a subclass of `com.snapchat.client.valdi_core.HTTPRequestManager`. It implements both `performRequest(HTTPRequest, HTTPRequestManagerCompletion)` and `performStreamingRequest(HTTPStreamingRequest, HTTPStreamingRequestListener)`.

The runtime manager router stores `Lshs` pairs of URL prefix and `HTTPRequestManager`; the registrations are `http://` and `https://`. It selects the manager by URL scheme. `Lpks` is an additional manager wrapper over an `ArrayList` and an `AtomicInteger`; it selects a manager from that list for ordinary requests.

Ordinary request conversion is in `Lg3k1.u(HTTPRequest, HTTPRequestManagerCompletion)`:

- `HTTPRequest.url` becomes a Java `URL`.
- `method` is forwarded as a String.
- `body` is forwarded as the original `byte[]` reference; the adapter does not copy it before constructing the task.
- `headers` is iterated as a Map and copied into a new `HashMap`; keys and values are cast to String.
- `priority` is not passed to the `Lvqy` task, and no priority getter use was found in this adapter path.

The resulting `Lvqy` task implements `Runnable` and `Cancelable`. Its request method calls:

- `new URL(...)`;
- `URL.openConnection()`;
- `HttpURLConnection.setInstanceFollowRedirects(false)`;
- `setConnectTimeout(30000)` and `setReadTimeout(30000)` (milliseconds);
- `setRequestMethod(String)`;
- `setRequestProperty(String,String)` for request headers;
- `getOutputStream()`, `OutputStream.write(byte[])` and `close()` when a request body is present;
- `getResponseCode()`, `getHeaderFields()`, and `getErrorStream()` / `getInputStream()`.

HTTP error status codes are represented as an `HTTPResponse` and are not by themselves mapped to `onFail`; `onFail(String)` is used for thrown request/transport errors. The response DTO is `HTTPResponse(int statusCode, Object headers, byte[] body)`. The implementation reads the selected response stream completely into a `ByteArrayOutputStream` and returns a materialized byte array. It converts the response header map into a `HashMap`; the helper `Ljgq.P0(List)` selects the first value from a multi-value header list, so duplicate values are not preserved in this ordinary response map. The status-line entry with a null header name is excluded.

The ordinary request header path uses `setRequestProperty` and a String-to-String map. The helper `Llc81.w(...)` participates in special header handling (including the Authorization header path); its complete policy has not been independently reconstructed.

The worker's completion contract is `HTTPRequestManagerCompletion.onComplete(HTTPResponse)` or `onFail(String)`. The worker catches failures and formats an `HTTP Request failed: ...` message. `cancel()` disconnects the active `HttpURLConnection` and cancels the queued/running `Future`; a future assigned after cancellation is also cancelled by the task's future setter. Exact callback suppression during an in-flight cancellation race is not proven.

### C. NativeStreamingHTTPClient module path — distinct from HTTPStreamingRequest

The Valdi `StreamingHTTPClientNativeModuleFactoryImpl.onLoadModule()` method returns a `NativeStreamingHTTPClient` module implementation, obfuscated class `Lv781`. `Lv781` owns an `Executors.newCachedThreadPool()` executor. Its `startStreamingRequest(String, String, List, List, byte[], NativeStreamingHTTPListener)` creates a `NativeStreamingHTTPRequest` implementation (`Lh881`), submits it to the cached thread pool, and returns it as the request handle.

`Lh881` stores URL, method, parallel request-header-name and request-header-value Lists, a complete request-body `byte[]`, listener and active `HttpURLConnection`. Its `run()` method:

1. Creates a Java `URL`, opens a connection and rejects non-`HttpURLConnection` URLs.
2. Disables redirects with `setInstanceFollowRedirects(false)`.
3. Sets the request method and adds the supplied header pairs with `addRequestProperty`.
4. Enables input and enables output when the body array is present.
5. Writes the entire request-body array to the output stream and closes it; this module's upload contract is a complete byte array, not incremental upload credits.
6. Gets response code and response headers, then invokes `NativeStreamingHTTPListener.onResponse(double, List, List)`.
7. Selects `getErrorStream()` for HTTP error status codes, with an input-stream fallback, otherwise reads the normal input stream.
8. Reads response data in 8192-byte buffer chunks and invokes `onData(byte[])` with a copy of each actual chunk.
9. Closes the response input stream and invokes `onComplete(String)`; the completion string carries the error detail on failure (there is no separate listener `onError` method in this module contract).

The request handle's `cancel()` disconnects its active connection. The run method checks cancellation state around connection setup and callback delivery, but disconnect can race with in-flight I/O/callback execution. This module path has no `requestBytes(int)`, `write(byte[],boolean)`, `onUploadReady`, or `onUploadStopped` methods.

The native streaming module's request and listener contract is therefore materially different from `HTTPStreamingRequest`: it takes one complete request body byte array and streams only the response body to callbacks.

### D. Separate HTTPRequestManager streaming-handle path

The Java `Luhs.performStreamingRequest(HTTPStreamingRequest, HTTPStreamingRequestListener)` path creates `Lg881`, a concrete `HTTPStreamingRequestHandle`. It also uses `HttpURLConnection`, but it is not the `NativeStreamingHTTPClient` module described above.

DTOs recovered from DEX:

| Type | Exact Java fields / constructor shape |
| --- | --- |
| `HTTPRequest` | `url:String`, `method:String`, `headers:Object`, `body:byte[]`, `priority:int`; constructor `(String,String,Object,byte[],int)` |
| `HTTPResponse` | `statusCode:int`, `headers:Object`, `body:byte[]`; constructor `(int,Object,byte[])` |
| `HTTPStreamingRequest` | `url:String`, `method:String`, `headers:ArrayList`, `hasBody:boolean`, `contentLength:Long` |
| `HTTPStreamingResponse` | `statusCode:int`, `statusText:byte[]`, `headers:ArrayList` |
| `HTTPHeader` | `name:byte[]`, `value:byte[]` |

The `HTTPHeader` byte fields use the `Lptg.f` charset constant, resolved by the DEX static initializer to ISO-8859-1. The streaming response path converts the Java response message to status-text bytes and emits header pairs as `HTTPHeader` entries. Request headers are represented as a list, not the ordinary request's String map.

The streaming manager's connection setup (`Le881.run()`) calls `URL.openConnection()`, disables redirects, disables caches, enables input, sets output according to `hasBody`, and adds request headers. If `contentLength` is present it uses `setFixedLengthStreamingMode(long)`; if absent it uses `setChunkedStreamingMode(65536)`. No explicit connect or read timeout setter was found in this streaming manager path.

**Download demand:** `requestBytes(int)` schedules a demand task (`Ld881`). Non-positive credit is rejected with `Invalid HTTP download credit`; positive values are added to the handle's available-download-byte counter. The response reader (`Lf881`) limits each read to the available credit and its 8192-byte buffer, decrements credit by the number of bytes read, copies the actual bytes and queues `onData(byte[])` (`La881`). This is byte-count backpressure, not a chunk-count hint.

**Upload demand:** the handle initially calls `onUploadReady(65536)`, exposing 65,536 bytes of upload credit. `write(byte[], boolean)` checks the available credit, copies the supplied byte array into an `Upload(bytes,end)` record, and queues processing. The boolean is stored as the record's `end` marker. The upload worker tracks cumulative uploaded bytes and rejects a final size that does not match the declared `contentLength` with `HTTP upload length does not match Content-Length`. The upload queue and credit accounting are visible, but the exact final OutputStream write helper and all re-credit transitions are not completely resolved from the stripped/obfuscated worker graph. No partial-write return value exists on this API; it is a void call with byte-credit validation.

The listener callbacks directly located in the Java worker path are `onUploadReady(int)`, `onResponse(HTTPStreamingResponse)`, `onData(byte[])`, and terminal `onComplete()` / `onError(String)` dispatch through the completion worker. The listener interface declares `onUploadStopped()`, but no Java callsite for it was found in the traced DEX path. Its invocation semantics remain unknown. Exactly-once terminal behavior and cancellation-vs-callback race guarantees are not proven.

Cancellation calls the handle's error/cleanup path, marks the handle closed, clears credits, detaches connection/input/output references, and schedules cleanup. The cleanup helper closes captured streams and disconnects the connection. The precise interleaving of a concurrently running read/write worker and terminal callback remains a race-sensitive area that should not be emulated without further tests/source.

### E. Transport configuration and Ktor boundary — updated

| Path | Redirects | Connect/read timeouts | Cache/output configuration | Body behavior |
| --- | --- | --- | --- | --- |
| Ordinary `HTTPRequestManager` (`Lvqy`) | disabled | 30,000 ms / 30,000 ms | no explicit custom proxy/TLS or connection-pool setup found | request byte array written; response fully buffered |
| `NativeStreamingHTTPClient` module (`Lh881`) | disabled | no explicit timeout setters found | input enabled; output when body present | complete byte-array upload; 8192-byte response callbacks |
| `HTTPRequestManager` streaming handle (`Lg881`) | disabled | no explicit timeout setters found | caches disabled; input enabled; output per `hasBody` | fixed-length or 65,536-byte chunked upload; credit-controlled response reads |

All three app-level paths call Java `URL.openConnection()` / `HttpURLConnection`; none passes an explicit `Proxy`, custom `SSLSocketFactory`, trust manager, or connection pool. Thus the app-level adapter relies on platform URLConnection defaults for proxy and TLS. Android's platform implementation may itself use different internals across OS releases; no direct application call to `OkHttpClient` or Ktor was found in these request methods. No explicit connection-pool policy or retry policy is exposed in the traced code.

The OAuth refresh `HttpClient` remains a separate Ktor path. No shared instance, engine object or adapter between that Ktor client and the Valdi `HttpURLConnection` paths was found.

## Updated stopping point

The app-level Java HTTP engine and the main runtime wiring are now identified. Remaining source gaps are narrower:

- the stripped C++ body of `Valdi::HTTPRequestManagerModuleFactory` and the exact internal lookup of the Java manager set by `NativeBridge.setRuntimeManagerRequestManager`;
- the exact `HTTPRequestManager` streaming upload OutputStream write helper/re-credit sequence, and whether/how `onUploadStopped()` is ever invoked;
- exact terminal callback guarantees and cancellation races for the Java streaming handle;
- ordinary response InputStream explicit-close behavior (the body-copy helper reads to EOF and the worker disconnects, but does not show a direct `InputStream.close()` call in the helper);
- any Android-version-specific platform URLConnection behavior, which cannot be derived from the app package alone.

No ChatJS transport was added: the evidence identifies the platform engine but does not yet provide a complete, portable Node.js contract for all streaming and lifecycle details.


## ChatJS private ordinary HTTP transport implementation — 2026-12-01

The earlier statement above that no ChatJS transport was added is superseded for the **ordinary request path only**. ChatJS now contains a private Node.js adapter at src/chatgpt/android-http-transport.cjs, with dedicated local-server tests in tests/android-http-transport.test.cjs and implementation notes in docs/ANDROID_ORDINARY_HTTP_TRANSPORT.md.

The adapter models the source-observed ordinary HTTPRequestManager request/response contract: HTTP/HTTPS, GET/POST/PUT/DELETE/PATCH, String-to-String request headers, byte-array request bodies, disabled redirects, 30-second connect/read inactivity timeouts, buffered byte response bodies, first-value duplicate response headers, HTTP statuses returned as responses, separate sanitized transport failures, and AbortSignal cleanup. The test-only factory injection permits deterministic short timeout and keep-alive tests.

This is **not** an Android HttpURLConnection implementation or a claim of platform equivalence. Node DNS/TLS/agent/proxy/socket behavior and timeout edge cases differ. The adapter is deliberately not exported or wired into auth, conversation or session flows. The request DTO's priority field is not mapped because its effect was not established. The NativeStreamingHTTPClient module, HTTPRequestManager streaming byte-credit handle and OAuth Ktor client remain separate and unimplemented by this adapter. The C++ manager-factory lookup, streaming upload writer/re-credit, onUploadStopped, terminal/cancellation races and explicit Java response InputStream close remain open Android-source questions.


### Packaging invariant clarification — 2026-12-01

CI's package-consumer verifier recursively enumerates all src/*.cjs and src/*.mjs modules and requires each to appear in the distribution archive. The new private adapter was therefore added to the archive allowlist and archive-manifest regression test, plus the package syntax-check command. These are narrowly scoped packaging entries; no public export, type declaration, dependency, package consumer behavior or archive tooling algorithm changed.




## Final available verification — 2026-12-01

The final documentation snapshot is main commit 33ae4531fbbc516c03875a49c852143ae78d1d7d (current main subsequently adds only the verification record commit 12bcca5ad593ce7d5b62067f3df2675a3f580ea1). CI run 46710480741 passed six Ubuntu 26.04 and Windows Server 2025 jobs across Node.js 22.x, 24.x and 26.x. Each completed job passed npm run check, 233 tests with zero failures/skips, archive/manifest checks, installed CommonJS/ESM consumers and NodeNext TypeScript fixtures. All three macOS 15 Intel jobs (Node 22.x, 24.x and 26.x) remained queued at last inspection. CodeQL run 46710480555 passed on commit 33ae4531fbbc516c03875a49c852143ae78d1d7d. The overall matrix is not claimed complete.

The inspected Ubuntu Node 24 artifact ZIP SHA-256 is eae4edc88de8a3a60099da18472b997ba4899da2dbd428f6b1298cb8ccc2a86b. Its contained ChatJS.tar.gz SHA-256 is a805dc49f6c99aac65415cbb8098fc3e5b48d622a38744531b7119366d460a59; the decompressed TAR SHA-256 is ddb3b37d089383f024f0da173d01d3e35a9126fdac71c293e17bff419e406401. The TAR contains 24 entries (root plus 23 package files). The archived transport source is 8,366 bytes, SHA-256 3003368ad4f3e043a388722ce29379c7108dfca2bd7652a04c4a8f448ad5a8d1. Subagent 3 verified identical inner archive bytes across the six Ubuntu/Windows artifacts. No macOS artifact exists for this final snapshot yet.

### Superseding CI closure — 2026-12-03

The 2026-12-01 final-verification paragraph above reflects the workflow state at that time and is superseded by later completed runs. CI `46710480741` ultimately completed all nine Ubuntu/Windows/macOS × Node 22/24/26 jobs successfully; CI `46711389778` also passed all nine. The later shared-main snapshot after the guest-provider documentation update, commit `18459ff57bf6272bdbfb5da1b34bbe7de98da22e`, passed CI `47043323206` across all nine jobs and CodeQL `47043323200`. The inspected Ubuntu Node 22 job passed `npm run check`, 233/233 tests with zero skips, the 23-file archive, installed CommonJS/ESM parity and NodeNext TypeScript consumers. The ordinary transport remains private/unexported/unwired, and all previously listed streaming/C++/platform-equivalence gaps remain open.
