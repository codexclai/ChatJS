# Android Voice, Media and Host Capability Findings

**IDENTITY: ChatJS Subagent 1 — Android Source Investigation**  
**Investigation date:** 2026-11-29  
**Scope:** ChatGPT Android 1.2026.321 non-Work client only. Android Work, Windows/Desktop, Windows Work and Codex CLI remain deferred sequencing tracks, not removed product scope.

## 1. Source integrity and method

The supplied ChatGPT-Android.xapk was re-read from the active source upload. Its XAPK and base APK hashes still match the prior manifest investigation:

- XAPK SHA-256: 22923301cf5fdd01adb0334fcb98c1af9b6395cb1177926ee7b4c28295fb973d
- Base APK SHA-256: 312b1d843d326a4c92f52e34ba394b9899d16cb23b3411c851ffeba7ebce3d3c

The ten DEX files were indexed using a temporary read-only DEX class-data/method-ID/code-item/invoke-reference parser. The parser was used to locate and cross-check method callsites, method descriptors, code-item offsets, string references and interface signatures; it is not a complete Java/Kotlin decompiler. Targeted Valdi modules were Zstandard-decompressed and their embedded module/source identifiers and serialized-contract strings were inspected. Neither the APK nor its JavaScript modules were executed.

### Relevant immutable source hashes

| Source | SHA-256 |
|---|---|
| classes.dex | ba3ad33e7341f5c63febca8cfe9c53697f0c58f30fcf919361c0d14f61d5f89c |
| classes3.dex | a43eb36ac99429790d5205e9796d88752b5bf0444de7df6eec1907a114063e37 |
| classes2.dex | aae7493e3716d33b94af3c707acfd201fe0e8bbf3a34e56ad06d0e67af0a490a |
| classes5.dex | 5b1bc8ed9e39e21ddd48a83643bab76c97ce28ca1d04534e26d9402296aabf44 |
| classes6.dex | 6723f9c8dbf64dc50ca5bec6a978e84b24ad99a669aa685827a5540f6675f371 |
| classes7.dex | e6ce742a0ed16dcd24d839631066e1826edf61c55336869599671e7fc424c46e |
| classes8.dex | e678fd49b6bb24c674ce2f775bfb4c9c1bc2d2040cc7f280fa99800b77c35897 |
| classes9.dex | 491d3780347edab1ee3d6e5da9e0503db409e98050146321675929b426531953 |
| chatgpt_services Valdi packet | f35889b1dcb63568449f6b9be0a122edbcf3ab50269763aa500f3b3dd2b43376 |
| oai_platform_services Valdi packet | c4ee8a32796663a307d638c811d6867e4a3c8cb73832fba5def78b5ba317547e |
| oai_voice_service Valdi packet | d474e2d4a9b0931cacd30215d116ded3cf2adb46e7382b326254ad834ca366c0 |
| audio_player Valdi packet | c9b80b1b7eb97f80d4191c7381b6cf171a19cf4920fef30612f0885d045f4ae6 |
| oai_file_picker Valdi packet | d2101ab8cdc520cccf02d2669d3cf6424624d04adcf10ae1213dbc037a9ba5ac |
| oai_attachments Valdi packet | 21e71e3dfdf6aabbf3ecdc310c706a5f6b80e07f9b4890cd401d58cb9166c099 |
| oai_conversation Valdi packet | 24f6a6e7293dd09d8d72f0c2d5c5ab8b5b546b34c2e0f260c9f93e08374a99f8 |

The prior ANDROID_CLIENT_MODULE_INVENTORY.md contains the complete 111-module inventory. This document adds method-level DEX and host-interface evidence for selected voice/media paths; it does not upgrade a module marker into a fully reconstructed workflow.

## 2. Voice and audio

### 2.1 Composer dictation: streaming capture and WebSocket

This is the clearest traced speech-input path. The DEX contains the first-party classes:

- com.openai.feature.dictation.impl.streaming.DictationStreamingClient (obfuscated class descriptor Lcom/openai/feature/dictation/impl/streaming/a;);
- StreamingDictationCapture (obfuscated coordinator Lp781;);
- StreamingAudioCapture (Lx681;);
- DictationCaptureFactory, DictationCaptureOwner, and VoiceSessionOwnerRegistry.Owner.

Method path and evidence:

1. Lx110.a in classes.dex (code offset 6,709,252) constructs the streaming client and its WebSocket request. Its string components are backend-api, dictation, v2, and stream; the resulting path is /backend-api/dictation/v2/stream. The host is supplied by client configuration; a complete absolute URL was not recovered.
2. The request sets Sec-WebSocket-Protocol: chatgpt-dictation. The client reads the negotiated chatgpt-dictation.audio-codecs response header and fails if the server does not select an offered audio format.
3. Lr781.a (code offset 7,710,328) creates Lx681, invokes its audio-capture start and queue setup, and owns the capture lifecycle.
4. Le96.invokeSuspend in classes3.dex (code offset 2,162,612) checks android.permission.RECORD_AUDIO before preparing AudioRecord input. Lx681.l in classes6.dex (code offset 6,029,792) calls AudioRecord.getMinBufferSize, builds AudioFormat and AudioRecord, applies a preferred input device when available, registers an AudioRecordingCallback, starts recording, and checks the active recording configuration for client-side silencing. Lx681.j reads audio data; the read loop reports capture interruption/failure and stops accepting chunks after close.
5. DictationStreamingClient.m (code offset 6,271,924) sends the session-start control and records sample_rate_hz, max_buffer_size_bytes, and audio_encoding as protocol fields. sendAudio(byte[]) forwards captured byte chunks. The exact serialized start-object nesting and all codec variants remain unresolved.
6. Finishing sends audio.flush, then session.close, and waits for session.updated with status=closed. The client rejects a missing authoritative final transcript. The event handler ignores unknown event types but treats invalid protocol/server errors and premature WebSocket closure as failures.

**Verified protocol facts:** WebSocket path, subprotocol, negotiated codec response header, the named session-start fields, byte-array audio send, flush/close sequence, closed-session wait, and final-transcript requirement.

**Not recovered:** the complete JSON schema for every start/server event, exact transcript event payload and serialization defaults, complete codec list/selection policy, absolute host URL, WebSocket auth header construction, timeout values, and all reconnect/resume behavior.

### 2.2 Streaming capture fallback and Bluetooth routing

Lp781.k contains explicit fallback behavior when streaming is unavailable or not ready at stop. Its strings include Falling back to batch transcription: streaming_not_ready_at_stop, Streaming dictation failed; falling back to batch transcription, and WAV media metadata audio/wav / audio.wav. Lx681 persists streaming audio to a WAV writer while continuing live streaming, so the fallback has locally retained audio rather than inventing a second recording.

The DEX also contains DictationBluetoothAudioRouter and explicit paths for an unconfirmed Bluetooth microphone: it falls back to the phone microphone and records activation/route failure. The exact route-selection thresholds and all device callback order are not decoded.

A capture-owner registry and DictationCaptureOwner/voice-session owner types guard overlapping capture ownership. This is a real local lifecycle/concurrency concern; ChatJS should not permit two independent host adapters to capture the same microphone simultaneously without an explicit arbitration contract.

### 2.3 Batch dictation: native MediaRecorder and multipart transcription

A separate VoiceService mode is handled by Lmf3.start in classes8.dex (code offset 2,029,204). The method reads VoiceSessionInput.mode; the Dictation mode branch constructs Lqz2, while Advanced takes a different path.

Lqz2 is the Android batch recording session:

- setMuted(boolean) pauses/resumes MediaRecorder;
- finish() stops (resuming first if paused), releases the recorder, and submits transcription work;
- cleanup cancels pending work, stops/releases the recorder and deletes temporary files;
- it fails explicitly when no active/completed recording exists or recording cannot be completed.

Ljf3.e(File) in classes8.dex (code offset 2,027,444) constructs a multipart request with the observed parts:

| Part | Evidence |
|---|---|
| dictation_session_id | string form generated from a UUID |
| attempt_id | string form generated from a UUID |
| file | audio/m4a, filename audio.m4a |

The source contains both /backend-api/transcribe and /api/voice/transcribe; VoiceServiceConfiguration supplies the base URL, configured header list and credential-provider callback. Which path is selected for every product/host combination remains unresolved. Ljf3.f parses a JSON response, reads the transcription value and handles an error value; a full response DTO/nullability contract was not recovered.

This batch path is distinct from the composer WebSocket path and its WAV fallback. Do not collapse them into one guessed upload protocol.

### 2.4 Separate DictationService contract

The native DictationService is distinct from the VoiceService session API and exposes createSession(DictationOptions, DictationObserver), getSupportsAudioLevels() and getSupportsSpeakChallenge(). DictationSession exposes start(), stop(), cancel() and dispose(). DictationOptions has the positional shape (String, DictationSpeakingExerciseContext, Boolean); the full field mapping is not recovered.

DictationObserver callbacks are onAudioLevel(double), onCancelled(), onDone(String), onError(DictationError), onRecording(), onSpeakChallengeProgress(String, DictationSpeakChallengeProgress), onStopping() and onTranscript(String). DictationSpeakChallengeProgress contains a list and boolean. The DictationTypes module identifies the speaking_exercise context kind. This proves a dedicated native dictation lifecycle and optional audio-level/speaking-challenge capabilities; the complete JS UI-to-native call path and all DTO field names remain open.

### 2.5 Account-scoped VoiceService and real-time voice

The native interface is explicit:

- VoiceService.getCapabilities() returns VoiceCapabilities with two booleans.
- VoiceService.start(VoiceSessionInput, VoiceSessionListener) returns a VoiceSession.
- VoiceSession exposes finish(), stop(), and setMuted(boolean).
- VoiceSessionMode contains Dictation and Advanced.
- VoiceSessionStatus contains Connecting, Listening, Thinking, and Speaking.
- Listener callbacks: onAssistantTranscriptComplete, onAssistantTranscriptDelta(String), onAudioLevel(double), onEnded, onError(VoiceFailure), onStatusChange(VoiceSessionStatus), onUserTranscript(String), onUserTranscriptDelta(String), and onUserTranscriptPreview(String).

Lmf3.start has a separate Advanced branch. It explicitly fails with Advanced voice requires an Android WebRTC transport if the injected transport is missing and also requires an active Android host Activity. Depending on host conditions it constructs either the Ls03 Valdi JS bridge or Lk83 native audio session; the exact condition selecting those two implementations is not yet mapped.

Lk83 uses Android AudioRecord, AudioTrack, AudioEffect and AudioManager. Its cleanup method stops/releases microphone capture, pauses/flushes/releases playback, releases audio effects and restores speakerphone/audio mode. setMuted(boolean) sends the JSON control {"type":"input_audio_buffer.clear"} through the voice WebSocket client. This is an exact observed control message, not a complete realtime event schema.

The injected VoiceServiceConfiguration contains a base URL, header list and credential-provider callback. Ljf3.d(path, json) builds a POST with JSON content type, configured headers, cancellation and response-size/error handling. No complete Advanced voice session signaling path or exact endpoint was recovered.

The Valdi VoiceService.js wrapper is account-scoped: its module references AccountVoiceService, DictationVoiceService, accountContainerForScope, authenticatedAccountService and dictationService; it tracks active/disposed session state and forwards the transcript/status callbacks above. This requires an active authenticated account scope. It is not a license to reuse account credentials outside the legitimate session service.

### 2.6 Android Voice Mode foreground, route and screen-share lifecycle

The DEX contains com.openai.voice.webrtc.VoiceModeForegroundService with onCreate, onStartCommand, onTaskRemoved and onDestroy. Its start path checks android.permission.RECORD_AUDIO; it explicitly logs RECORD_AUDIO not granted; not starting FGS and missing RECORD_AUDIO; skipping startForeground. It processes stop commands and notification payload fields including session_mode, muted, notification_activity, screen_share_session, and screen_share_request. On task removal it sends the package-scoped com.openai.voice.action.END broadcast.

The source string namespace VoiceModeService/* contains explicit operations/state for disconnect, muteMicrophone, unmuteMicrophone, observeMutedState, observeAudioRouteChanges, observeMicrophoneServiceFailures, observeConnectionState, observeEndRequests, disableCamera, observeCameraPosition, stopScreenShare, and observeScreenShareInactivity. These are Android Voice Mode (not Android Work) product components.

The screen-share capture chain is also present in the DEX:

- Lxc41.g (in classes2.dex, code offset 5,716,668) calls MediaProjectionManager.createScreenCaptureIntent() and stores/forwards the result through the screen-share request wrapper.
- Lccb1.b (in classes9.dex, code offset 4,739,016) obtains a MediaProjection from the result code/intent, registers a MediaProjection.Callback, and feeds a LiveKit WebRTC VideoCapturer/video sink.
- Lyc41.k constructs the projection request wrapper.
- The service's screen_share_session / screen_share_request notification payload, VoiceModeService/stopScreenShare, observeScreenShareInactivity, and the ChatgptAndroidScreenShareBubbleFlow event establish the product relationship to Android Voice Mode.

This is a verified Android Voice Mode screen-share capability, not an inference from the manifest's screen-content permission. The full UI-to-request-to-capturer callback chain and stop/cancel race are not yet fully deobfuscated. System MediaProjection consent is user-mediated; ChatJS must never silently capture a screen.

Voice Mode also has camera state operations (disableCamera, observeCameraPosition, preferredCameraPosition) and a ChatgptVoiceCameraPhotoInput event. The exact camera-frame/photo payload and its conversation insertion method are still open.

### 2.7 Read Aloud, speech synthesis and generic audio playback

The Valdi SpeechSynthesizer.js wrapper imports OAISpeechSynthesisService from the account container and exposes setSource, play, stop, dispose and releaseSession. Its source validation references language, playbackSpeed and pronunciationHint. The native OAISpeechSynthesisSource constructor has six positional fields (five strings and one double); the complete mapping of all six fields is not recovered.

Native contract:

- OAISpeechSynthesisService.createSession(source, observer);
- OAISpeechSynthesisSession.play/stop/dispose;
- observer onStateChanged(OAISpeechSynthesisState);
- statuses Idle, Loading, Playing;
- state carries OAISpeechSynthesisStatus plus a boolean, with a second constructor variant adding OAISpeechSynthesisError;
- error carries failure stage, message and optional numeric HTTP status.

ReadAloudPlaybackService in classes5.dex receives a MediaSession token, creates a MediaController, registers/unregisters callbacks, exposes transport pause control, and creates a foreground media notification channel named read_aloud_playback. This is Android host playback/notification lifecycle, not the synthesis request schema. Exact synthesis endpoint, audio bytes/URL response, and full state-field names remain unresolved.

The separate native INativeAudioPlayerController interface exposes loadItemWithUrl, play, pause, seek, setRate, setVolume, unload, dispose, and setListener. Listener callbacks include onLoaded(AudioPlayerItemMetadata), onFailure(AudioPlayerError), onPlaybackProgress(double), onPlaybackBufferDurationChanged(double), and onPlaybackEnded. Its direct relationship to Read Aloud or Voice Mode is not established.

### 2.8 Dictation persistence and interruption boundaries

The DEX contains DictationHistoryRepository, dictation_history, transcript/recording/waveform/conversation deletion and read operations, and recovery of interrupted WAV recordings. The database schema and retention policy were not reconstructed. Bluetooth routing can fall back to the phone microphone. Voice Mode observes route changes and microphone-service failures; native cleanup releases recording/playback resources and restores audio routing.

**Not recovered:** automatic reconnection/resume of a live voice session after process death, phone call, audio focus loss or route change; exact interruption ordering; persisted session tokens; and whether every history recording is retained or deleted under every terminal state.

## 3. Image, video and attachment capabilities

### 3.1 Native file-picker and embedded media contracts

The DEX defines FilePickerService with these methods:

- getCapabilities() and getEmbeddedCapabilities();
- pickFiles(FilePickerOptions, FilePickerCompletion);
- createRecentPhotoPicker(FilePickerOptions, FilePickerCompletion);
- createEmbeddedPicker(FilePickerOptions, FilePickerCompletion).

FilePickerOptions has the constructor shape (List, double, double, double, FilePickerSource); its three numeric fields align with the policy's file-count/per-file/total-size limits, but their numeric values are not recovered here. FilePickerSource distinguishes Files, Photos and Camera. FilePickerCompletion reports selected files or a failure.

EmbeddedMediaPickerSession exposes getState, getViewFactory, confirm, cancel, capture, showAllPhotos, switchCamera and toggleFlash. Its state includes picker phase, selected count and camera state; camera-state strings include facing, flash mode, flash availability, camera switching and capture availability. RecentPhotoPickerSession exposes getState, select(id) and cancel. Module state strings include permission-waiting, ready, importing, completed, cancelled and failed phases.

The native CameraX metadata helper Liuf.e() in classes2.dex (code offset 2,672,072) calls Context.checkSelfPermission(android.permission.CAMERA). First-party selfie-flow methods contain the explicit user-denial message User rejected camera permissions for the selfie flow. Camera result key strings identify Composer, Image Capabilities, ImageGen Likeness, Images Home, Image Prompt Builder and Reference Photo entrypoints. These keys establish separate camera entrypoints, not one shared camera request schema. No runtime permission prompt was invoked during this investigation.

### 3.2 Attachment draft and image preparation

The Valdi modules oai_file_picker and oai_attachments expose the picker and attachment-draft boundary. Attachment-controller method strings include file selection, recent-photo selection, camera capture, paste/data-URL acquisition, consume/adopt/accept, removal, cancellation and disposal. Image helpers reference readImage, makeAssetFromBytes, dataUrl, imageDimensions, and PNG/GIF/JPEG/WebP handling.

The existing source-backed upload-policy record remains authoritative for the exact supported file selection allowlist: document extensions/MIME types plus image/gif, image/jpeg, image/png, and image/webp; image dimensions are validated. ChatJS's current file-upload-policy.cjs is only local validation, not an uploader. The video/* marker occurs in oai_attachments, but its callsite relationship to FilePickerPolicy and a complete video upload path were not established; do not claim generic video attachment support from that marker alone.

The previously traced ChatGPTFileUploadService workflow and routes remain in ANDROID_CLIENT_PROTOCOL_FINDINGS.md: reservation, signed upload destination, content transfer and processing/finalization. This investigation did not add a new upload route or change the existing exact upload schema evidence.

### 3.3 Conversation images and generated-image gallery

The chatgpt_services module contains ChatGPTImageGalleryClient.js with:

- /backend-api/my/recent/image_gen for the account's generated-image library;
- /backend-api/images/bootstrap for the image-count bootstrap response;
- a requirement for an authenticated account identifier;
- fallback to inspecting recent account conversations if the image library is unavailable.

Observed response validation is more specific than the earlier module inventory: the gallery response must contain an items array, is bounded by a page-size limit, and accepts only a string-or-null cursor. Image bootstrap images_count must be a non-negative number. Image items/related models reference image_url, authentication requirements, prompt metadata, image_share / media_generation types and recreation_prompt. Invalid or untrusted non-HTTPS image URLs are omitted. The complete item optional/nullability schema and pagination termination rules remain unresolved.

Conversation image handling includes file-service:// and image_asset_pointer references, authenticated image-request paths and /backend-api/files/download; the download response requires status=success and an HTTPS download_url. Image pointers and generated-image gallery records are distinct from an upload reservation.

The compiled client contains decodeModelWrittenDILResult, the image_gen marker, and account-setting names image_gen_enabled / image_gen_holdout_active. These support a model-written image-generation result path and rollout/eligibility gates. The gallery is a read path, not the generation request. **No exact image-generation request body, generation endpoint, generation response schema or complete conversation event transition was recovered.** Do not invent one.

### 3.4 Video boundary

Three distinct observations must not be conflated:

1. video/* is a string in oai_attachments; its exact picker/transport callsite remains unverified.
2. DEX class Llyl0 builds a camera/media recorder with MP4 output, video/audio source, frame rate, size, encoders, orientation and input surface. Some callsites are the Persona camera SDK and others remain obfuscated; this is not proof of a general ChatGPT composer video recorder or video attachment workflow.
3. LiveKit's MediaProjection/VideoCapturer path is Android Voice Mode screen sharing, not a user-selected video file upload.

No video-generation request or video-specific attachment processing/response schema was recovered.

## 4. Host adapter, permission and consent requirements

The portable Node.js core can implement only the protocol/state parts that are independently source-traced. It must not assume an Android device or silently access host resources.

| Host capability | Required optional adapter contract | Consent/security boundary |
|---|---|---|
| Microphone capture | capability discovery, permission status, start/read/pause/resume/stop, selected device, sample format, interruption events, cancellation and release | User-triggered permission; fail closed when absent/denied; never auto-start or keep recording after session close |
| Audio playback/routing | play/pause/seek/rate/volume, audio focus/route notifications, stop/dispose and media-session integration when host supports it | Do not assume speakers, route, foreground service or media-session APIs |
| Speech synthesis | source validation, session create/play/stop/dispose, state/error callbacks | Account-scoped service and legitimate authentication; do not synthesize fake completion |
| File/media picker | explicit pickFiles/recent photos/camera operations, capability query, result metadata, cancel/dispose | User selects each file/photo; caller controls bytes and host path; do not enumerate a gallery without consent |
| Camera capture | permission status/request, open/capture/switch camera/flash/close | Request only from an explicit camera action; respect OS denial and device absence |
| Screen share | system MediaProjection prompt, result-code/intent handoff, capture stream, stop/callback lifecycle | Must be initiated by the user and mediated by the OS; never silently capture, persist or upload screen content |
| Local files | caller-supplied byte stream/resource and metadata | Portable core must not assume filesystem layout or upload without explicit operation |

Account-bound voice and generated-image gallery operations must continue to use ChatGPT's legitimate account/session service and authorization. Do not copy Android cookies, tokens, secure-store records or native keys into ChatJS. Do not add telemetry, dictation analytics, voice usage analytics, image-generation exposure reporting, or background uploads; those SDK reporting strings are not product functionality to port.

## 5. ChatJS implementation coverage and limitations

The live repository still has no complete Android product workflow. Current source provides generic SSE framing and private, deterministic protocol/policy/authentication helpers. In particular:

- src/chatgpt/file-upload-policy.cjs is local validation only; no actual media upload, processing or download exists.
- There is no ChatJS VoiceService, DictationService, SpeechSynthesizer, AudioPlayer, voice-session state machine, realtime audio transport, dictation WebSocket client, batch transcription client or microphone adapter.
- There is no ChatJS FilePickerService, RecentPhotoPicker, EmbeddedMediaPicker, camera/photo adapter or MediaProjection/LiveKit screen-share adapter.
- There is no image-generation client, image gallery client, authenticated conversation image downloader, or image-generation result lifecycle.
- There is no complete video input, video recording, video processing or video generation workflow.

These findings are source investigation, not new runtime capabilities. Do not count module markers, interface declarations, local policy helpers or test fixtures as implemented product workflows.

## 6. Prioritized remaining investigation and implementation work

1. Decode the complete DictationStreamingClient serializer models and exact session-start/server-event JSON, codec negotiation, WebSocket auth headers, timeout and cancellation behavior.
2. Finish the VoiceModeService-to-LiveKit service/transport graph, exact SDP/signaling/token routes, mute/audio route/interruption callbacks, stop/resume semantics and active-activity lifecycle.
3. Resolve the six SpeechSynthesisSource field mapping, state boolean meaning, full error/status DTOs, service transport and its relation to ReadAloudPlaybackService.
4. Trace camera result-key owners to concrete Composer, Image Capabilities, ImageGen Likeness, Images Home and Reference Photo UI flows; establish camera prompt/denial/cancel callbacks and file picker numeric limits.
5. Resolve whether the video/* attachment marker reaches FilePickerPolicy and upload; identify the actual caller of the MP4 recorder and separate Persona SDK capture from ChatGPT product media.
6. Trace image-generation invocation and result events through the conversation decoder; recover the exact request/response schema and eligibility gates rather than inferring from gallery endpoints.
7. Only then design portable Node.js protocol modules plus optional audio, speech, picker, camera and screen-share adapters; add deterministic contract tests and authorized end-to-end tests for every real workflow.

## 7. Verification and stopping boundary

Static checks performed in this investigation:

- Re-read and hash-checked the supplied XAPK and base APK.
- Zstandard-decompressed the seven targeted Valdi modules and matched their decompressed SHA-256 values to the committed module inventory.
- Parsed all ten base-APK DEX class/method tables and inspected the selected code-item invoke references and constants.
- Cross-checked the exact interface signatures, method code offsets, routes, callback names, and permission/media API references listed above.

Not performed: Android install/launch, runtime permission prompt, camera/microphone/screen capture, user/account sign-in, ChatGPT network request, transcription, image generation, audio playback, live screen share, or any upload. No user media or credentials were accessed. No ChatJS production implementation or third-party source artifact was added.


## 8. DictationService contract clarification — 2026-11-29

The native interface was independently checked in classes2.dex: createSession(DictationOptions, DictationObserver), getSupportsAudioLevels(), and getSupportsSpeakChallenge(). The returned DictationSession exposes start, stop, cancel and dispose. DictationOptions is a three-field positional constructor (String, DictationSpeakingExerciseContext, Boolean). Observer methods are onAudioLevel, onCancelled, onDone, onError, onRecording, onSpeakChallengeProgress, onStopping and onTranscript. The speaking-challenge progress DTO is a list plus boolean. This interface is separate from VoiceService.start and from the composer streaming client path; exact DTO names/field mapping and callsite ownership remain unresolved.


## 9. Runtime permission and speech-recognizer clarification — 2026-11-29

The composer streaming-dictation preparation coroutine Le96.invokeSuspend in classes3.dex (code offset 2,162,612) checks Context.checkSelfPermission(android.permission.RECORD_AUDIO) before preparing AudioRecord input. The CameraX metadata helper Liuf.e in classes2.dex (code offset 2,672,072) checks Context.checkSelfPermission(android.permission.CAMERA). These are permission gates, not proof that this investigation obtained a grant or that ChatJS may request permissions automatically.

A method-reference scan across all ten DEX files found no callsite to android.speech.SpeechRecognizer. The traced speech-input implementation is native audio capture followed by ChatGPT dictation WebSocket/batch transcription. This negative result is limited to the packaged DEX call references; it does not make claims about third-party keyboards or operating-system speech input.
