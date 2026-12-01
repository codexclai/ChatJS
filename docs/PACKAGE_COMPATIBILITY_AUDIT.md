# Package compatibility and reliability audit

**IDENTITY: ChatJS Subagent 3 — Package Compatibility and Reliability Engineer**  
**Date:** 2026-11-28  
**Repository:** `codexclai/ChatJS`, existing `main` branch  
**Scope:** public TypeScript consumer compatibility, generic SSE cancellation/framing, and distributable archive integrity. This audit does not implement Android networking or claim ChatGPT-specific streaming.

## Findings

### Confirmed defects and corrections

1. **ESM declaration/runtime mismatch.** The previous shared declaration advertised a named `ChatJS` ESM export, while `src/index.mjs` exposed only the default object and five other named exports. The ESM entry now exports `ChatJS` as a named binding, and the ESM declaration matches it.
2. **CommonJS/ESM declaration ambiguity.** One shared `.d.ts` declaration was used for different module shapes. The package now selects `types/index.d.mts` for ESM and `types/index.d.cts` for CommonJS through conditional exports. The legacy `types/index.d.ts` remains the top-level fallback. The CJS declaration uses `export =` for realistic `import ChatJS = require('ChatJS')` usage.
3. **Incomplete public error declarations.** The SSE error supports the runtime constructor signature `new ServerSentEventError(message, { code, cause })`, which the previous declaration did not include. Both format-specific declarations describe its constructor and options. Client EventEmitter methods used by the runtime are represented in the declarations.
4. **SSE event-byte double counting.** The parser counted a nonempty field line and then counted the recognized `data`, `event`, or `id` value a second time. A UTF-8 payload that exactly fit the configured byte limit could be rejected. The parser now counts each raw field line once; the regression fixture tests a multibyte value at the exact limit.
5. **SSE cancellation blocked on cleanup.** The parser raced an outstanding `iterator.next()` against AbortSignal, but then awaited `iterator.return()` in `finally`. A non-cooperative iterator whose read and return promises never settle could keep the parser operation pending after cancellation. The parser now requests `return()`, observes asynchronous rejection, and does not await untrusted cleanup. The same nonblocking cleanup is used on parse failure and early consumer close.

### Coverage gaps, not asserted runtime defects

- A generic SSE parser remains only a byte-framing primitive. There is no ChatGPT event decoder, request transport, reconnect policy, or Android conversation streaming implementation.
- An arbitrary async iterator can ignore `return()` and its own cancellation mechanism. ChatJS can stop awaiting it and stop issuing reads, but cannot forcibly reclaim resources owned by an uncooperative source. Callers must provide a source that cooperates with iterator cleanup or its own AbortSignal.
- Source control in this session did not provide an online local checkout. Direct `npm run check`, `npm ci`, and local tarball extraction could not be run here. The new checks are wired into the CI workflow; the current main-head workflow result must be observed before treating them as passing.
- No authorized ChatGPT service E2E was performed or needed for this package-level audit.

## Cross-realm byte-source compatibility — 2026-12-01
### Bounded transient decoding for oversized source chunks

The same streaming pass also found that the parser decoded an entire yielded Uint8Array into one JavaScript string before enforcing line/event limits or yielding its first event. The source owns the original chunk, but the parser's full decoded copy could add a large transient allocation and delay incremental delivery for an oversized single chunk.

The parser now decodes fixed 16 KiB views with `TextDecoder.decode(..., { stream: true })`, processing/yielding each window before decoding the next. This bounds the parser's transient decoded text per source chunk, retains UTF-8 state across internal window boundaries, and allows consumer backpressure to pause before the remainder is decoded. Added a regression with a single source chunk whose four-byte UTF-8 character crosses the 16 KiB window boundary.

- Runtime commit: `3759205f64cfbf78988e27d633709f981576fe38`.
- Regression commit: `5e33df0bbc228db16a99b2c75604d00d154b7f1e`, with newline framing correction `b111a547524f6e42995cbb3ab0c400a349dd983a`.
- The windowing does not cap the original Uint8Array allocation supplied by the source; the source remains responsible for bounding its own chunk size. It avoids an additional full-chunk decoded string allocation inside ChatJS.
- Initial verification was pending at this point; final shared-main CI and CodeQL results are recorded under Verification status below.


A Node.js VM reproduction exposed another generic SSE input defect: a genuine `Uint8Array` created in a different VM realm fails `value instanceof Uint8Array` in the host realm, even though `ArrayBuffer.isView(value)` is true and the typed-array internal tag is `Uint8Array`. The parser incorrectly rejected it with `CHATJS_SSE_INVALID_CHUNK`.

The parser now uses the intrinsic typed-array tag getter together with `ArrayBuffer.isView` to recognize genuine `Uint8Array` views across realms, while still rejecting `Uint8ClampedArray`, `Int8Array` and `DataView`. A regression creates both cross-realm `Uint8Array` and `Uint8ClampedArray` values with Node's built-in `vm` module and verifies acceptance/rejection respectively.

- Reproduction on Node v22.16.0 confirmed `instanceof Uint8Array === false`, `ArrayBuffer.isView === true`, and the native typed-array tag `Uint8Array`; the pre-fix parser rejected the chunk.
- Runtime fix: `2e1f6b9f00534b7cf3581bab26ef150db65fc006`.
- Regression: `c6530d9b42e6c4916d362e8ace7ee7cc7380f4ee`.
- The fix uses Node built-ins only and does not widen acceptance to other byte-view types.
- Subagent 2 corrected the array-remove fixture expectation in `b3a04baa1775a5f3ac19d6227082f1dfd09fdbd8`; the final 217/217 CI run on `49bb4104` includes that correction.

## Concurrent source-module distribution correction — 2026-12-01
### Current-main verification boundary after packaging repair

Historical intermediate failure, resolved before final verification: archive CI run `46687214833` correctly caught the missing decoder manifest entry; after the package fix, a Subagent 2-owned test expected `[3]` after removing `/list/0` from `[1,2,3]`, while normal splice semantics produced `[2,3]`. Subagent 2 corrected that expectation and the subsequent stream-consumer tests. The final shared-main CI run `46689552969` passed all 217 tests and downstream package consumer verification. Subagent 3 did not edit the decoder or its tests.


While reviewing Subagent 2's newly committed Android conversation event decoder, the existing package-consumer verifier correctly failed because `src/chatgpt/android-conversation-event-decoder.cjs` was present in `src/` but absent from the explicit archive manifest. The new module was already included in `npm run lint`; the defect was specifically distribution completeness.

Fixed the packaging manifest and exact archive fixture to include the decoder. The existing consumer verifier recursively discovers all `.cjs` and `.mjs` source modules and asserts that every discovered module is in the archive manifest, so future source additions fail package verification if omitted. Subagent 2's implementation and tests were not edited.

- Archive manifest commit: `68ee5233e4ec17608ea5f7dca6ab5b2e3c4182b1`.
- Exact archive fixture commit: `4618cea83829888f53af95a0bdae2fd89033bc4d`.
- The failure was reproduced by push CI run `46686930493` on Subagent 2's source addition; all 182 unit tests (including the new close regression) passed before package verification failed with `Source module missing from archive: src/chatgpt/android-conversation-event-decoder.cjs`.
- Final archive completeness is verified by CI `46689552969` and CodeQL `46689552862`; the 22-file artifact includes all 15 source modules and all package export targets.

## Additional lifecycle reliability finding — 2026-12-01

A fresh review of `ChatJSClient.close()` found a cleanup defect not covered by the previous lifecycle tests. The method set the client closed, emitted `close`, and only then removed listeners. Node's `EventEmitter.emit()` propagates a listener exception synchronously; if a listener threw, `removeAllListeners()` was skipped. Because later `close()` calls are intentionally idempotent, the listeners could remain retained indefinitely.

Fixed this by placing listener removal in `finally`. The original listener exception still propagates, and subsequent close calls remain no-ops. Added a regression that asserts exception identity/propagation, closed state, skipped later listeners (normal EventEmitter semantics), complete listener removal across event names, and idempotent repeated close.

- Runtime commit: `91bb042c1c7193595945f2ab714b8ba71a95147e`.
- Regression commit: `2f555240a7e9ac2705acddba9c1031a8571b2a2a`.
- CI and CodeQL for the exact pre-fix baseline `cef5ffd143cf96696f1ac78fcc8b851ba23fa990` passed (runs `46203323205` and `46203323155` respectively): 181/181 tests; archive build/extraction; installed CJS/ESM smoke tests; NodeNext TypeScript fixtures.
- CI/CodeQL for the new fix commit are running; do not treat the new regression as verified until their results are inspected.

## Changes made

- Added separate NodeNext declaration files for ESM and CommonJS, with matching runtime exports and constructor/lifecycle signatures.
- Added strict `.mts` and `.cts` consumer fixtures and a NodeNext TypeScript project using `strict`, `skipLibCheck: false`, and `verbatimModuleSyntax`.
- Pinned TypeScript 5.9.3 as a development-only dependency and added a lockfile. It is not a runtime dependency.
- Added `scripts/test-package-consumers.cjs`, invoked by `npm run check`. It parses the generated archive, verifies the exact manifest, ensures every source `.cjs`/`.mjs` module and package export target is present, extracts into a temporary installed-package layout, loads the CommonJS and ESM surfaces, checks named/default export identity, and compiles both consumer fixtures.
- Extended the archive with both format-specific declarations. The archive builder exposes its immutable manifest for verification while preserving normal command-line generation behavior.
- Updated CI to run `npm ci --ignore-scripts --no-audit --no-fund` before checks and to assert the named ESM `ChatJS` binding.
- Added targeted SSE regression tests for exact UTF-8 byte limits, abort with a permanently pending `next()` and `return()`, synchronous cleanup throws, and consumer early-break with a never-settling `return()` promise. The early-break test uses a deterministic custom iterator rather than relying on async-generator finalizer scheduling.

## Test inventory

The existing SSE suite already includes coverage for:
- split UTF-8 sequences and BOM handling;
- CR, LF, and split CRLF delimiters;
- multiline data, comments, unknown fields, empty data events and data-less blocks;
- invalid IDs and retry values;
- terminal input without a blank-line dispatch;
- invalid source/chunk/options and line/event byte limits;
- already-aborted signals, abort during a pending read, consumer early exit;
- Node.js `Readable` and WHATWG `ReadableStream`.

This task adds three focused regressions:
1. exact `maxEventBytes` boundary with multibyte UTF-8;
2. abort settles promptly while `next()` and `return()` are both permanently pending;
3. `return()` throwing synchronously does not mask the original parser error.

The new NodeNext consumers check CJS `import = require`, ESM named/default imports, constructors, option/error types, lifecycle methods, read-only status, and invalid call shapes. Package verification tests archive membership and installed ESM/CommonJS parity.

## Verification status

**Verified.** The latest code-bearing commit in this audit, `49bb410407fc7d836edb9c4e462a063a1ae9d8f2`, passed CI run `46689552969` and CodeQL run `46689552862`. Subsequent `main` commits after this verified code commit updated documentation/project-state records only; no runtime or test changes followed it.

CI evidence on Node.js `v26.13.1`:

- `npm ci --ignore-scripts --no-audit --no-fund` completed.
- `npm run check` completed: generated project state synchronized, all 34 Markdown files passed local-link checks, **217/217 tests passed**, and the archive was built with 22 files.
- Package verification passed: exact archive manifest/source parity, installed CommonJS/ESM parity, and both NodeNext TypeScript consumer fixtures (2 files, TypeScript 5.9.3).
- The CI workflow's separate extracted-package CommonJS and ESM smoke tests passed.
- CodeQL completed successfully on the same code commit.

I also downloaded and inspected the actual CI artifact:

- Artifact ID: `15509494153`; ZIP SHA-256: `33fd23729302d8b72cd1457f80fb4e3db88f713ed2170d85f6ff0a1bfaccfa5c`.
- Inner `ChatJS.tar.gz` SHA-256: `419420f8db7eeaa8c51ddfab6d263f109c8e7e5d3667aa76ec98d7a368bcc31d`.
- Archive contains the package metadata/docs, all 15 discovered `.cjs`/`.mjs` source modules (including the Android conversation event decoder), and all three declaration files. All seven package/export targets are present.
- Manual extraction and installed CJS/ESM smoke tests passed; the extracted parser also accepted a genuine cross-realm Uint8Array.

Local runtime spot checks ran under Node `v22.16.0` for the cross-realm typed-array and split-UTF-8 window behavior. The full project suite has been run in CI on Node 26.13.1; do not infer that a broader Node version support matrix is already certified.

## Remaining risks and handoff

1. The full test/check/package/CodeQL gate is green on code commit `49bb4104`; the current branch head is documentation-only commit `847687e5`. Re-run the current-head workflow if any subsequent code or test file changes.
2. Only current Node.js LTS (26.13.1) has a full CI suite run. Node 22.16.0 has focused local smoke checks, not a full package matrix.
3. An arbitrary async source that ignores both cancellation and `iterator.return()` can retain resources it owns; ChatJS requests cleanup without awaiting forever but cannot forcibly terminate the source.
4. The 16 KiB decode window bounds ChatJS's transient decoded string allocation; it does not cap the original Uint8Array allocation supplied by the source.
5. Keep product-specific Android transport, full event-schema coverage and authorized end-to-end interoperability tracked separately; this package audit is not evidence that a complete Android client workflow is implemented.


## 2026-12-01 — Node.js compatibility and abort-listener cleanup addendum

The previous single-LTS limitation is superseded. CI now tests Node.js `22.x`, `24.x`, and `26.x` independently on Ubuntu, with `fail-fast: false` and distinct artifacts per major. Package metadata and lockfile declare `engines.node: >=22`.

- CI `46691712784` on `ad86485bed84ef4289a81ac69ec819828ad7277a`: all three matrix jobs passed; Node versions were 22.23.5, 24.22.3 and 26.13.1. Each ran `npm run check`, 218/218 tests, the 22-file archive build, package manifest/installed-consumer checks, NodeNext TypeScript fixtures and extracted CJS/ESM smoke tests.
- Added a focused SSE regression that instruments a real AbortSignal and proves its registered abort listener is removed on both normal EOF and cancellation. This is an explicit resource-cleanup invariant not previously asserted by the suite.
- The matrix/cleanup change is on commit `ad86485`; the subsequent `engines >=22` package/lockfile metadata change is on `c2180968`. CI `46691882488` and CodeQL `46691882413` both completed successfully on the latest code/package head `c2180968e886e012ce4decb0ca627e4b6d94a628`; all three Node matrix jobs passed.
- The package compatibility boundary is now Node.js 22 or newer, with CI coverage for Node 22, 24 and 26 on Ubuntu. This does not claim Windows/macOS or architecture-specific host-adapter compatibility; those remain a separate future matrix once host adapters exist.


## Cross-platform package portability verification — 2026-12-01

### Reproduced defects and fixes

1. **Windows generated-document line endings.** Windows Server 2025 checked out generated Markdown with CRLF while `docs:check` regenerated LF and compared exact bytes. The Windows Node 24.22.3 and 26.14.0 jobs on CI run `46706743812` failed at `docs:check`; lint and install had passed. Added root `.gitattributes` with `* text=auto eol=lf` in commit `0011e800bbb00403b8f9549bccdd61ef8808e5b1`. Subsequent Windows Node 22/24/26 runs passed the exact generated-doc check.

2. **New private source omitted from the distribution archive.** Subagent 4 added `src/chatgpt/android-http-transport.cjs` and its tests without adding the source to the existing explicit archive allowlist. CI run `46707665844` reproduced `Source module missing from archive: src/chatgpt/android-http-transport.cjs` after all 233 unit tests passed. The failure was observed on Ubuntu, Windows and macOS. Commit `e1044d325fa3b595463b9505bb1dd9ca84c11f76` added the source to `scripts/build-module-archive.cjs`, the archive expected-file fixture, and the package syntax-check command. The transport remains private, unexported and unwired; inclusion in the source archive does not add a public package export.

3. **Platform-specific gzip metadata.** Before normalization, the Windows and Unix `ChatJS.tar.gz` files differed at exactly byte 9 of the gzip header (OS marker 10 on Windows, 3 on Unix), even though their decompressed TAR payloads were byte-identical. Commit `c311defd2c5ffd7fd1ae8fe61d782aeead8386dc` normalizes the gzip OS marker to 255 and adds an archive regression assertion. The resulting gzip archive is byte-identical across the six Ubuntu/Windows Node 22/24/26 artifacts inspected.

### CI matrix and exact results

The workflow now uses `fail-fast: false`, stable runner labels `ubuntu-26.04`, `windows-2025`, and `macos-15-intel`, and artifact names containing both OS and Node version. There is deliberately no workflow-level cancellation group: a push from another subagent does not cancel an in-flight matrix. Each workflow run retains its own artifacts and results; older runs can queue behind newer pushes.

Latest inspected run: CI `46709472634` on workflow commit `acb75b8c56207a9f354a636c820273fd360afc32`. The package source is the same as code commit `c311defd2c5ffd7fd1ae8fe61d782aeead8386dc`.

| Runner label and observed image | Node.js version | Result |
| --- | ---: | --- |
| Ubuntu 26.04.1 LTS; `ubuntu-26.04` image `20261122.9.1` | 22.23.5 | Pass — 233/233, 0 skipped |
| Ubuntu 26.04.1 LTS; `ubuntu-26.04` image `20261122.9.1` | 24.22.3 | Pass — 233/233, 0 skipped |
| Ubuntu 26.04.1 LTS; `ubuntu-26.04` image `20261122.9.1` | 26.13.1 | Pass — 233/233, 0 skipped |
| Windows Server 2025 build 10.0.26100; `windows-2025-vs2026` image `20261123.321.1` | 22.23.5 | Pass — 233/233, 0 skipped |
| Windows Server 2025 build 10.0.26100; `windows-2025-vs2026` image `20261123.321.1` | 24.22.3 | Pass — 233/233, 0 skipped |
| Windows Server 2025 build 10.0.26100; `windows-2025-vs2026` image `20261123.321.1` | 26.14.0 | Pass — 233/233, 0 skipped |
| macOS 15.7.9; `macos-15-intel` / `macos-15` image `20260824.0482.1` | 24.19.0 | Pass — 233/233, 0 skipped |
| macOS 15 Intel | 22.x | Queued at last inspection; not verified |
| macOS 15 Intel | 26.x | Queued at last inspection; not verified |

Each completed job ran `npm ci --ignore-scripts --no-audit --no-fund` and `npm run check`, including syntax checks, generated docs/link checks, unit tests, archive build, manifest verification, installed CommonJS/ESM parity and the two NodeNext TypeScript consumer fixtures (TypeScript 5.9.3). The archive contains 23 regular files (16 source modules, 3 declarations, and 4 package metadata/documentation files). No tests were skipped in the seven completed matrix jobs.

CodeQL run `46709472589` passed on workflow commit `acb75b8c56207a9f354a636c820273fd360afc32`.

### Archive verification

Across the six Ubuntu/Windows artifacts from CI run `46708871184` and the macOS 15 Node 24 artifact from run `46709472634`:

- `ChatJS.tar.gz` SHA-256: `d688bd630a0c0203a21d7d922b2c996f5ffaf9551af8e398b9bbc74557b85db9`
- Decompressed TAR payload SHA-256: `148de727294aaa627875e9364c23801caaa80e20e19bcce2fcf4f22ed5449524`
- Both hashes match across Ubuntu 26.04, Windows Server 2025, and macOS 15 Intel artifacts inspected. The outer GitHub artifact ZIP digests are per-run/per-platform and are not the inner package archive hash.

### Remaining compatibility boundary

The current package has complete Node 22/24/26 verification on Ubuntu 26.04 and Windows Server 2025, and Node 24.19.0 verification on macOS 15 Intel. macOS Node 22 and Node 26 remain queued and are not claimed as passing. Recheck CI run `46709472634` before extending the macOS claim. No Windows/macOS host-adapter behavior, additional OS releases, or complete architecture matrix is certified by these package checks.


### Final documentation snapshot — 2026-12-01

The documentation-only package compatibility update is commit `33ae4531fbbc516c03875a49c852143ae78d1d7d`. Its CI run `46710480741` passed all six Ubuntu/Windows combinations (233/233 tests, zero skips); the three macOS 15 Intel jobs were queued at last inspection. CodeQL `46710480555` passed.

Because `ChatJS.md` is included in the distribution archive and its runtime-compatibility paragraph changed in that documentation commit, the current archive hash differs from the earlier `c311def` snapshot. Six Ubuntu/Windows artifacts from run `46710480741` were downloaded and compared:

- Current `ChatJS.tar.gz` SHA-256: `a805dc49f6c99aac65415cbb8098fc3e5b48d622a38744531b7119366d460a59`
- Current decompressed TAR SHA-256: `ddb3b37d089383f024f0da173d01d3e35a9126fdac71c293e17bff419e406401`
- All six Ubuntu 26.04 / Windows Server 2025 Node 22/24/26 artifacts produced identical inner gzip and TAR hashes. The current macOS artifacts for this documentation snapshot were not yet available.

The previous `d688bd63...` gzip / `148de727...` TAR hashes remain correct for the immediately preceding package snapshot, including the completed macOS 15 Node 24 artifact from run `46709472634`; they are superseded for the final documentation snapshot by the hashes above.
