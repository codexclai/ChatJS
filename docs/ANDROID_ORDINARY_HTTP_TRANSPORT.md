# Android ordinary HTTP transport implementation findings

**Owner:** ChatJS Subagent 4 — Android Ordinary HTTP Transport Implementation Engineer  
**Implementation scope:** ordinary Android NativeHTTPClient / HTTPRequestManager requests only  
**Status:** private Node.js adapter implemented; public API and authentication integration intentionally absent

## Source basis

The Android application-level ordinary request path is traced in [ANDROID_NATIVE_HTTP_MANAGER_TRACE.md](ANDROID_NATIVE_HTTP_MANAGER_TRACE.md). The app registers HTTP and HTTPS through its ordinary HTTPRequestManager; the concrete Java adapter uses java.net.HttpURLConnection. The observed configuration disables redirects and sets connect and read timeouts to 30,000 ms. Request bodies are byte[]; response bodies are buffered byte[]; HTTP error statuses are normal response values; transport failures use the separate failure callback. Multi-value response headers are reduced to their first value.

The Node implementation is src/chatgpt/android-http-transport.cjs. It is deliberately private and is not imported by the package entry point, authentication code, conversation code, or streaming modules.

## Implemented contract

- Request shape: { url: string, method: string, headers?: Record<string,string>, body?: Uint8Array }.
- Supported source-observed methods: GET, POST, PUT, DELETE, PATCH.
- HTTP and HTTPS use Node's built-in node:http and node:https.
- Only HTTP(S) URLs are accepted; URL userinfo is rejected.
- Header names/values are validated using Node's HTTP validators. Header values must be strings.
- The request body must be a byte-oriented Uint8Array (including Buffer); it is passed without text decoding. A content length is added for a supplied body only when neither content-length nor transfer-encoding was supplied.
- Redirects are not followed by the adapter.
- Every HTTP status, including 3xx/4xx/5xx, resolves to { statusCode, headers, body }.
- Response bytes are accumulated and returned as a Buffer.
- Response headers are reduced in raw wire order: the first occurrence of a header name wins, case-insensitively. The output retains the spelling of that first occurrence.
- Transport failures reject with AndroidHttpTransportError and stable, sanitized codes. Raw Node error messages and causes are not propagated, avoiding URL/token leakage.
- AbortSignal abort destroys the response/request (and therefore its active socket) and rejects with ANDROID_HTTP_ABORTED. The listener and timeout handles are removed on every settlement path.
- Default connect and response-read/inactivity timeouts are 30,000 ms. A private factory option permits short deterministic timeout tests; zero explicitly disables the corresponding timeout.
- The adapter does not retry, prewarm, authenticate, resolve credentials, or issue any request except when perform is explicitly called.

## Node versus Android differences and limits

This is a source-guided behavioral adapter, not a claim that Node reproduces Android's platform implementation byte-for-byte.

1. Node's HTTP/HTTPS stack, DNS resolution, TLS defaults, connection agents/pooling, proxy behavior and platform trust stores differ from Android HttpURLConnection. No Android-specific TLS, proxy, pooling, DNS or socket configuration is inferred or fabricated.
2. Node request and response objects have different lifecycle semantics from HttpURLConnection and Java Future. AbortSignal cancellation destroys the Node request/socket; it is not literally Java disconnect() plus Future.cancel().
3. The Node connect timeout covers waiting for the socket's connect/secureConnect event. The response-read timeout is an inactivity timer from request finish while awaiting response bytes and is reset as data arrives. Android's setConnectTimeout and setReadTimeout are platform-defined; edge behavior during DNS, TLS handshake, upload and pooled connection reuse may differ.
4. Node's response rawHeaders preserves duplicate wire entries; the adapter selects the first occurrence. Header-name casing in the returned map is the first wire spelling, whereas Java Map casing/order is not established as a cross-platform guarantee.
5. Node's byte arrays are represented by Buffer/Uint8Array. The adapter returns Buffer, which is a Uint8Array subclass. It does not promise Java array identity or mutability equivalence.
6. The Java request DTO also contains priority; no source-backed mapping of that field into HttpURLConnection behavior was established, so this adapter does not invent scheduling semantics for it.
7. This implementation is not the NativeStreamingHTTPClient module and is not the HTTPRequestManager.performStreamingRequest byte-credit handle. Neither streaming interface is implemented here. OAuth refresh's Ktor client is also separate.

## Verification

Dedicated local-server tests are in tests/android-http-transport.test.cjs. They exercise the five observed methods, binary and UTF-8 bytes, empty bodies, headers, first-value duplicate reduction, redirects, HTTP error statuses, validation, HTTP and HTTPS, connect/read timeout paths, connection failure, abort paths, listener cleanup and keep-alive cleanup. The HTTPS test creates a temporary self-signed certificate with the local OpenSSL executable; it skips only if OpenSSL is unavailable. No real ChatGPT host, credentials or external endpoint is used.

The adapter remains intentionally unwired until its contract and test results are reviewed at the integration boundary.


## Package verification integration

The private source is included in the internal ChatJS distribution archive and syntax-check list because the repository's package-consumer verifier requires every CommonJS/ESM source module under src/ to be present in the archive. It remains private: there is no package export, public TypeScript declaration or runtime wiring. The archive inclusion is packaging completeness, not a public capability claim.


## Final available verification — 2026-12-01

The final documentation snapshot is main commit 33ae4531fbbc516c03875a49c852143ae78d1d7d (current main subsequently adds only the verification record commit 12bcca5ad593ce7d5b62067f3df2675a3f580ea1). CI run 46710480741 passed six Ubuntu 26.04 and Windows Server 2025 jobs across Node.js 22.x, 24.x and 26.x. Each completed job passed npm run check, 233 tests with zero failures/skips, archive/manifest checks, installed CommonJS/ESM consumers and NodeNext TypeScript fixtures. All three macOS 15 Intel jobs (Node 22.x, 24.x and 26.x) remained queued at last inspection. CodeQL run 46710480555 passed on commit 33ae4531fbbc516c03875a49c852143ae78d1d7d. The overall matrix is not claimed complete.

The inspected Ubuntu Node 24 artifact ZIP SHA-256 is eae4edc88de8a3a60099da18472b997ba4899da2dbd428f6b1298cb8ccc2a86b. Its contained ChatJS.tar.gz SHA-256 is a805dc49f6c99aac65415cbb8098fc3e5b48d622a38744531b7119366d460a59; the decompressed TAR SHA-256 is ddb3b37d089383f024f0da173d01d3e35a9126fdac71c293e17bff419e406401. The TAR contains 24 entries (root plus 23 package files). The archived transport source is 8,366 bytes, SHA-256 3003368ad4f3e043a388722ce29379c7108dfca2bd7652a04c4a8f448ad5a8d1. Subagent 3 verified identical inner archive bytes across the six Ubuntu/Windows artifacts. No macOS artifact exists for this final snapshot yet.

## Superseding cross-platform verification closure — 2026-12-03

The earlier 2026-12-01 paragraph above records the state at the time, when macOS jobs were still queued. Later workflow inspection supersedes that pending status: CI run `46710480741` ultimately completed all nine Ubuntu 26.04 / Windows Server 2025 / macOS 15 Intel × Node.js 22/24/26 jobs successfully. A subsequent shared-main CI run `46711389778` also completed all nine jobs successfully. After the guest-provider documentation update, CI `47043323206` again passed all nine jobs; the inspected Ubuntu Node 22 job ran `npm run check`, 233/233 tests with zero skips, the 23-file archive/manifest checks, installed CommonJS/ESM parity and NodeNext TypeScript consumers. CodeQL `47043323200` passed on `18459ff57bf6272bdbfb5da1b34bbe7de98da22e`. No claim is made that the subsequent documentation-only `[skip ci]` commits reran CI; the verified code/package snapshot is unchanged.
