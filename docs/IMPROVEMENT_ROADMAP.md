# Video Short Converter Improvement Roadmap

## Purpose
This roadmap captures the improvement plan for the Video Short Converter. Work is intentionally sequenced so reliability and maintainability improve before larger editing and assisted-creation features are introduced.

## Guiding principles
- Keep changes incremental, reviewable, and protected by CI.
- Preserve existing user-facing behavior unless a sprint explicitly targets product behavior.
- Prefer typed, testable modules over large multi-responsibility components.
- Keep browser-side video processing reliable and observable without excessive debug noise.
- Keep normal PR validation fast; expensive/specialized checks should be path-scoped or separate.
- Keep AWS deployment disabled while paid AWS hosting is not desired.
- Avoid dependency automation churn for dormant infrastructure.

## Sprints 1-15
Status: **Complete**
Delivered the repository/architecture hardening, editing and framing workflow, export preview/preferences, Docker testing, self-hosted FFmpeg runtime, Cognito refresh reliability, crop/audio controls, transcript-assisted clip discovery, caption preview/SRT workflow, multi-clip queue, browser-local recovery, zero-cost maintenance policy, caption compatibility validation, browser-rasterized caption burn-in, and the in-app caption runtime safety gate.

## Sprint 16 - Automated browser caption-runtime coverage
Status: **Complete**
Delivered:
- Add a focused Chromium/Playwright test that loads the application's self-hosted FFmpeg.wasm core in a real browser.
- Rasterize a caption overlay through the production caption renderer and feed it to FFmpeg's in-memory filesystem.
- Execute the same generated-color, PNG-overlay, H.264 encode shape used by the runtime safety gate and require non-empty MP4 output.
- Configure cross-origin isolation headers consistently for local static serving, Docker/nginx, and Vercel so FFmpeg.wasm can initialize reliably.
- Keep the test fixture generated in-browser, avoiding binary fixtures, external downloads, AWS, and paid services.

## Sprint 17 - Path-scoped caption runtime validation
Status: **Complete**
Delivered:
- Move the expensive Chromium/FFmpeg caption smoke test out of the always-running general CI workflow.
- Trigger the browser encode gate only when caption rendering, video processing, FFmpeg runtime assets, browser test infrastructure, static serving, or dependency manifests change.
- Keep normal TypeScript, ESLint, unit-test, and production-build validation unchanged on every PR.
- Preserve the real-browser caption safety coverage while avoiding Chromium installation and a second production build for unrelated changes.
- Retain independent concurrency cancellation for both standard CI and the specialized caption runtime workflow.

## Sprint 18 - Smarter local clip ranking
Status: **Complete**
Delivered:
- Improve transcript-assisted short suggestions without adding a cloud analysis provider, API key, paid service, or network dependency.
- Reward candidates that begin at sentence-like boundaries instead of mid-thought.
- Reward candidates that finish with strong punctuation so suggested clips are more likely to feel complete.
- Recognize lightweight hook language such as questions, how/why/what openings, contrast, results, tips, problems, and mistakes.
- Preserve the existing 30–60 second bounds, non-overlap behavior, and human-in-the-loop selection.
- Add deterministic tie-breaking so identical transcript input produces stable suggestions.
- Cover hook/boundary preference and deterministic ranking with focused tests.

## Sprint 19 - PKCE login reliability
Status: **Complete**
Delivered:
- Bind every PKCE verifier to a cryptographically random OAuth `state` value instead of one global verifier key.
- Validate callback state, transaction age, redirect URI continuity, and callback origin before exchanging the authorization code.
- Automatically hand login off to the configured callback origin before generating PKCE when sign-in starts on a preview or alternate hostname, preventing origin-scoped browser storage loss.
- Re-enter Cognito authorization from that configured origin without carrying the verifier through the URL.
- Remove completed or invalid PKCE transactions and reject stale callbacks with actionable error messages.
- Add focused tests for cross-origin handoff, successful state-bound token exchange, missing state, missing transactions, and expired transactions.

## Sprint 20 - Per-clip export-setting snapshots
Status: **Complete**
Delivered:
- Snapshot framing, quality, frame rate, audio, caption style, and caption burn-in choices when a clip is added to the queue.
- Restore a queued clip's saved settings when it is selected for further editing.
- Use each queued clip's own saved settings during batch export instead of applying the current global editor state to every clip.
- Persist queued clip snapshots through browser-local project recovery while remaining compatible with older queue items that have no settings snapshot.
- Persist the current caption burn-in choice as part of project recovery.
- Carry the selected frame rate into FFmpeg output so the existing frame-rate control now affects generated files.
- Add focused queue/recovery tests for snapshots and legacy compatibility.

## Sprint 21 - Production dependency security gate
Status: **Complete**
Delivered:
- Keep reproducible `npm ci` installs while skipping npm's broad install-time audit of development-only packages.
- Add an explicit high-severity production dependency audit to normal CI with `npm audit --omit=dev --audit-level=high`.
- Fail pull requests if a high or critical vulnerability enters the dependencies shipped with the application.
- Keep existing Snyk coverage and avoid duplicate noisy failures from development-only test/coverage tooling.
- Preserve the fast CI shape and avoid lockfile surgery, forced major upgrades, AWS activation, or paid services.

## Sprint 22 - Single-download batch ZIP export
Status: **Complete**
Delivered:
- Keep queued clips rendering sequentially through FFmpeg so browser memory pressure remains predictable.
- Collect the generated MP4 files and package batches of two or more clips into one standards-compliant ZIP download.
- Build the ZIP entirely in the browser without adding an npm dependency, network upload, AWS resource, or paid service.
- Store MP4 files without recompression so packaging does not waste CPU trying to compress already-compressed video.
- Stream CRC-32 calculation when browser support is available and reuse each generated File as a ZIP Blob part instead of duplicating full video buffers.
- Sanitize and de-duplicate archive entry names, keep one-clip exports as a direct MP4 download, and reject unsupported ZIP32-size batches with actionable errors.
- Add focused tests for CRC-32, archive naming, duplicate entry handling, ZIP signatures, and empty-batch validation.

## Sprint 23 - Resilient batch export and retry
Status: **Complete**
Delivered:
- Continue processing the remaining queue when an individual clip export fails instead of aborting the entire batch.
- Preserve and download/package every clip that exported successfully during a partially failed run.
- Track failed queue items independently and surface them directly in the clip queue.
- Provide a one-click retry action that reprocesses only failed clips rather than repeating successful work.
- Report partial-success and failure summaries while keeping full failures actionable.
- Clear stale failure markers when a failed clip is removed or a new source is loaded.
- Add focused tests for partial success, multiple failures, failure summaries, queue highlighting, and retry invocation.

## Sprint 24 - Batch export manifest
Status: **Complete**
Delivered:
- Add a versioned `export-manifest.json` to multi-clip ZIP exports without adding a service or dependency.
- Record the source filename, export timestamp, queue order, clip names, in/out times, durations, successful output filenames, and per-clip failure messages.
- Include a manifest even when a multi-clip batch has only one successful output so partial exports remain self-describing.
- Keep single queued-clip export as a direct MP4 download with no extra browser download.
- Keep all manifest generation local in the browser and package it through the existing ZIP writer.
- Add focused tests for deterministic manifest content and JSON sidecar creation.

## Sprint 25 - Reproducible export manifest settings
Status: **Complete**
Delivered:
- Advance the batch manifest schema to version 2 and record each queued clip's saved framing, quality, frame rate, audio, caption-style, and caption-burn settings.
- Mark whether settings were captured for each clip so older recovered queue items never imply reproducibility when they predate per-clip snapshots.
- Deep-copy nested caption settings into the manifest so later in-memory edits cannot mutate the generated handoff metadata.
- Preserve queue order, output mapping, partial-failure reporting, and all-local ZIP packaging.
- Add focused tests for captured settings, legacy provenance, and immutable manifest snapshots.

## Sprint 26 - Browser-local export history
Status: **Complete**
Delivered:
- Keep the ten most recent completed batch-export results in browser local storage using metadata only; never persist video bytes.
- Record clip counts, successful output filenames, failed clip names/messages, and completion timestamps after each batch attempt.
- Surface the recent export history beneath the clip queue and update it immediately after an export or retry finishes.
- Provide a local Clear history action and listen for browser storage changes so multiple tabs stay in sync.
- Safely ignore malformed persisted history and cap retention to prevent unbounded local-storage growth.
- Add focused storage and UI tests while keeping the feature dependency-free, local-only, and zero-cost.

## Sprint 27 - Downloadable export-history manifests
Status: **Complete**
Delivered:
- Retain a metadata-only manifest snapshot with each new browser-local export-history entry.
- Record queue order, clip timing/duration, success/failure state, output filenames, failure messages, and captured per-clip render/audio/caption settings.
- Add a Download metadata manifest action for retained history entries without storing generated video bytes.
- Preserve backward compatibility for existing Sprint 26 history entries that predate retained manifests.
- Keep history capped at ten entries and local to the browser with no backend, network upload, AWS resource, or paid service.
- Add focused tests for metadata-only snapshots, legacy history parsing, and downloadable JSON manifest creation.

## Sprint 28 - Restore queue from export history
Status: **Complete**
Delivered:
- Rebuild clip queue items from retained export-history manifests, including names, ranges, and captured per-clip export settings.
- Generate fresh queue IDs so restored history never collides with historical queue identity.
- Add a Restore queue action beside downloadable history manifests.
- Reuse the existing browser-local project recovery flow when the editor does not provide a live restore callback, keeping local-file permission handling unchanged.
- Reject malformed historical ranges before they can be restored.
- Add focused helper and UI tests while keeping the feature dependency-free, local-only, and zero-cost.

## Sprint 29 - Source-aware history restore
Status: **Complete**
Delivered:
- Advance new export-history manifests to schema version 2 when the current project source fingerprint is available.
- Retain the original local source name, size, and last-modified timestamp as metadata only; never store video bytes or a file handle.
- Build restored project recovery directly from retained history source identity so the user can re-select and validate the exact original video.
- Keep schema-version-1 history and older entries backward-compatible, with existing recovery metadata used only as a legacy fallback.
- Surface the retained source filename in recent export history and reject malformed schema-version-2 source fingerprints.
- Add focused tests for source metadata round-trips, validation, and source-specific recovery creation.

## Sprint 30 - Batch export orchestration extraction
Status: **Complete**
Delivered:
- Extract sequential batch execution outcome handling, failure-ID collection, direct-download selection, ZIP/manifest packaging, and final status/error generation from the oversized editor component into a typed orchestration module.
- Keep FFmpeg rendering inputs and editor state ownership unchanged so the refactor does not alter export behavior.
- Preserve direct MP4 downloads for one queued clip, ZIP plus manifest packaging for multi-clip or partial-success batches, retry messaging, and all-failure handling.
- Keep export-history recording in the existing resilient batch runner so source-aware history behavior remains unchanged.
- Reduce `VideoEditor.tsx` export-path responsibilities to render callbacks, progress/state updates, and browser download dispatch.
- Add focused orchestration tests for single success, partial multi-clip success, and complete failure.

## Sprint 31 - Clip render option extraction
Status: **Complete**
Delivered:
- Extract queued-clip render option resolution from `VideoEditor.tsx` into a pure typed helper.
- Keep saved per-clip setting snapshots authoritative while preserving current-editor fallback behavior for legacy queue items.
- Centralize video, audio, output filename, caption-burn, caption-style, and clip-scoped transcript cue construction.
- Preserve FFmpeg invocation, progress reporting, batch orchestration, retry targeting, and browser download behavior.
- Add focused tests for legacy fallback behavior, saved-setting precedence, sanitized output naming, and transcript cue scoping.

## Sprint 32 - Centralized editor export settings snapshot
Status: **Complete**
Delivered:
- Build one typed `ClipExportSettings` snapshot from the current editor state instead of reconstructing the same export-affecting fields in multiple paths.
- Reuse that snapshot when adding clips to the queue, building browser-local project recovery, and providing fallback settings for legacy queue items during batch export.
- Deep-copy caption style into the snapshot and recovery state so later editor mutations cannot silently alter retained settings.
- Add a typed recovery-state builder that maps the shared settings snapshot into the existing recovery schema without changing persisted compatibility.
- Keep single-clip processing, FFmpeg invocation, queue selection restore behavior, batch orchestration, retry, history, ZIP, and manifest behavior unchanged.
- Add focused tests for complete snapshot coverage, nested caption immutability, and recovery construction from the shared snapshot.

## Sprint 33 - Centralized recovery settings normalization
Status: **Complete**
Delivered:
- Reuse one typed normalizer for top-level recovery settings and queued-clip settings.
- Add `recoveryExportSettings` as the typed inverse of recovery-state construction.
- Preserve the project-recovery v1 storage schema and legacy queue compatibility.
- Deep-copy nested caption style at recovery boundaries.
- Add focused tests proving malformed top-level and queued settings normalize consistently.

## Sprint 34 - Recovered trim-range hardening
Status: **Complete**
Delivered:
- Clamp negative recovered trim endpoints to zero.
- Clear reversed or zero-length top-level trim ranges instead of restoring impossible edits.
- Preserve valid incomplete start-only/end-only recovery marks.
- Reject queued clips with negative starts, reversed ranges, or zero-length ranges.
- Preserve the existing recovery storage schema and valid saved projects.
- Add focused regression coverage for malformed top-level and queued ranges.

## Sprint 35 - Recovery source fingerprint validation
Status: **Complete**
Delivered:
- Reject empty or whitespace-only saved source filenames.
- Require source size and last-modified values to be non-negative safe integers.
- Preserve valid zero-byte and zero-timestamp fingerprints rather than relying on truthiness checks.
- Centralize source fingerprint parsing.
- Keep the existing project-recovery v1 schema and valid saved projects unchanged.
- Add focused regression coverage for malformed and boundary-value source metadata.

## Sprint 36 - Agile project controls and immutable recovery queue snapshots
Status: **Complete**
Delivered:
- Make project planning/status explicit and durable in the repository.
- Ensure recovery metadata is a true point-in-time snapshot of queued clips and nested export settings.

- Added an Agile operating model with cadence, Definition of Ready, Definition of Done, risk controls, and sprint review expectations.
- Added a prioritized product backlog with explicit item state and cost/privacy constraints.
- Brought roadmap status through Sprint 35 up to date.
- Deep-copied recovery queue items, per-clip export settings, and nested caption styles when constructing recoverable state.
- Added a regression test proving later mutation of the live queue cannot change the retained recovery snapshot.
- Preserved recovery schema compatibility, user-facing behavior, AWS-disabled policy, and zero-cost/local processing.

## Sprint 37 - Centralized editor settings application
Status: **Complete**
Delivered:
- Remove duplicated export-setting application logic from `VideoEditor.tsx` without changing editor behavior.

- Added one typed helper that applies every `ClipExportSettings` field through explicit setters.
- Reused the helper for recovered projects and queued clips with saved settings.
- Reused `recoveryExportSettings` instead of manually mapping recovery fields in the component.
- Copied nested caption style before applying it so active editor state cannot alias retained settings.
- Added focused coverage for complete setter application and caption-style isolation.
- Preserved queue selection, project recovery, export, AWS-disabled policy, and local-only processing behavior.

## Sprint 38 - Export preference persistence extraction
Status: **Complete**
Delivered:
- Remove browser-local export preference parsing/serialization from `VideoEditor.tsx` while preserving the existing preference contract.

- Added a typed parser for saved preset, crop positions, and quality preferences.
- Clamped finite crop percentages to 0–100 and ignored malformed/non-finite values.
- Ignored invalid JSON and unsupported quality values without breaking editor initialization.
- Added deterministic serialization for the current preference snapshot.
- Reused the helper from the editor's load/save effects.
- Added focused coverage for valid, malformed, clamped, and serialized preferences.
- Preserved the existing local-storage key, editor behavior, AWS-disabled policy, and local-only processing.

## Sprint 39 - Trim-range normalization extraction
Status: **Complete**
Goal:
- Remove trim-range normalization and duration arithmetic from `VideoEditor.tsx` while preserving current editing behavior.

Acceptance criteria:
- Add pure typed helpers for loaded-media range normalization, exact start updates, exact end updates, and explicit range selection.
- Clamp loaded/exact trim values using the existing duration boundaries.
- Preserve current null/end semantics for open-ended-to-duration normalization.
- Keep duration calculations non-negative.
- Reuse the helpers from metadata loading, exact in/out edits, and suggested/queued clip selection.
- Add focused unit coverage for negative/out-of-range values, open-ended ranges, and reversed selected ranges.
- Keep user-facing editor behavior, AWS-disabled policy, dependencies, and local-only processing unchanged.
- Require normal CI and any applicable specialized checks to be green before merge.

## Sprint 40 - Active render-option resolution
Status: **Complete**
Goal:
- Remove active single-clip render-option construction from `VideoEditor.tsx` and resolve it through a typed helper.

Acceptance criteria:
- Build active video, audio, output, and caption options from `ClipExportSettings` in one pure helper.
- Scope transcript cues to the active trim range using the existing transcript behavior.
- Reuse the helper in the preview-first processing path.
- Keep batch export behavior, filenames, user-facing behavior, dependencies, AWS-disabled policy, and local-only processing unchanged.
- Add focused unit coverage for active render option resolution.

## Sprint 41 - Playback navigation calculation extraction
Status: **Complete**
Goal:
- Remove playback seek/offset and mark-boundary arithmetic from `VideoEditor.tsx` while preserving current interaction behavior.

Acceptance criteria:
- Add pure helpers for seek clamping, time offsets, frame-step conversion, mark-in normalization, and mark-out normalization.
- Reuse the helpers in direct seeking, quick jumps, frame stepping, and mark-in/out handlers.
- Preserve the existing near-zero mark-in snap and never allow mark-out before mark-in.
- Add focused tests for bounds, frame offsets, near-zero mark-in, and mark-out-before-start cases.
- Keep user-facing behavior, dependencies, AWS-disabled policy, and local-only processing unchanged.

## Sprint 42 - Profile API CORS reliability hotfix
Status: **Complete (repository changes)**
Goal:
- Restore profile load/save reliability for HTTPS-hosted app deployments without changing the static-export architecture.

Acceptance criteria:
- Allow HTTPS browser origins in API Gateway HTTP API CORS while retaining the configured primary origin.
- Preserve JWT authorization and the existing profile API route/payload contract.
- Convert browser-level profile fetch failures into an actionable profile API/CORS diagnostic instead of a generic `Failed to fetch`.
- Add focused auth coverage for the network failure path.
- Keep automated AWS deployment disabled; infrastructure changes require the existing explicit/manual deployment process.
- Add no new dependency or paid service.

Operational follow-up:
- The API Gateway CORS change is not live until the explicitly authorized/manual Terraform apply is performed. Automated AWS deployment remains disabled.

## Sprint 43 - Recovery schema versioning and migration
Status: **Complete**
Goal:
- Make persisted project recovery evolution explicit instead of relying on implicit shape compatibility.

Acceptance criteria:
- Serialize new recovery data in a versioned envelope while keeping the existing local-storage key.
- Continue parsing legacy unversioned v1 recovery payloads so existing browser data is preserved.
- Reject unknown or malformed schema versions rather than guessing how to interpret them.
- Keep the existing recovered editor-state validation/normalization rules unchanged.
- Add focused tests for versioned round trips, legacy migration, and unknown-version rejection.
- Add no dependency, paid service, cloud processing, or automated AWS deployment.

## Sprint 44 - Source selection and recovery resolution extraction
Status: **Complete**
Goal:
- Remove video validation, recovery matching, and initial trim/queue decision logic from `VideoEditor.tsx` while preserving current source-selection behavior.

Acceptance criteria:
- Add one typed resolver for source validation and pending-recovery matching.
- Return the initial trim range, queue, and warning/error state required by the editor.
- Restore recovery only when stable source metadata matches the selected file.
- Preserve large-file warnings when recovery is not applied.
- Reuse the resolver from the file-selection handler while keeping React/media element state ownership in the editor.
- Add focused tests for invalid files, matching recovery, mismatched recovery, and large-file warnings.
- Keep dependencies, AWS-disabled policy, cloud processing, and user-facing behavior unchanged.

## Sprint 45 - Keyboard shortcut resolution extraction
Status: **Complete**
Goal:
- Remove shortcut eligibility and key-mapping decisions from `VideoEditor.tsx` while preserving existing editor keyboard behavior.

Acceptance criteria:
- Add a pure typed resolver for supported editor shortcuts.
- Ignore shortcuts when no video is loaded, processed preview is visible, or focus is in input/select/textarea/contenteditable controls.
- Preserve Space play/pause, left/right frame stepping, and I/O mark-in/out mappings.
- Keep event prevention behavior unchanged for playback/frame navigation.
- Reuse the resolver from the global keydown effect while keeping media/state actions in the editor.
- Add focused tests for supported keys, editable targets, preview/no-video state, and unrelated keys.
- Keep dependencies, AWS-disabled policy, cloud processing, and user-facing behavior unchanged.

## Sprint 46 - Browser file lifecycle extraction
Status: **Complete**
Goal:
- Remove browser object-URL and download DOM plumbing from `VideoEditor.tsx` while preserving current file/preview/export behavior.

Acceptance criteria:
- Add shared helpers for replacing object URLs, revoking object URLs, and dispatching browser file downloads.
- Reuse URL replacement for selected source files and processed preview files.
- Reuse URL cleanup for processed resets and component cleanup effects.
- Reuse download dispatch for processed single clips and packaged batch downloads.
- Preserve downloaded filenames and asynchronous temporary-URL revocation behavior.
- Add focused tests for replacement cleanup, null cleanup, and browser download dispatch.
- Keep dependencies, AWS-disabled policy, cloud processing, and user-facing behavior unchanged.

## Sprint 47 - Clip queue mutation extraction
Status: **Complete**
Goal:
- Remove clip queue append/rename/remove/retry filtering logic from `VideoEditor.tsx` while preserving queue behavior.

Acceptance criteria:
- Add pure helpers for appending a queue item, renaming a queue item, removing a queue item, removing failed ids, and selecting failed clips.
- Preserve existing default clip naming/index behavior through `createClipQueueItem`.
- Preserve queue ordering and immutable array updates.
- Keep failed-id cleanup synchronized with clip removal.
- Reuse failed-clip selection for retry export.
- Add focused unit tests for append, rename, remove, failed-id cleanup, and failed-clip selection.
- Keep dependencies, AWS-disabled policy, cloud processing, and user-facing behavior unchanged.

## Sprint 48 - Time and progress presentation extraction
Status: **Complete**
Goal:
- Remove editor time formatting, open-trim duration math, and render progress normalization from `VideoEditor.tsx` while preserving displayed values and progress behavior.

Acceptance criteria:
- Add pure helpers for editor time formatting, open-ended trim duration, single-export progress normalization, and batch progress calculation.
- Preserve support for both fractional (0–1) and percentage (0–100) processor progress callbacks.
- Preserve the existing 99% cap during active single-clip processing until completion is explicitly set to 100%.
- Preserve batch progress ordering and final 100% completion behavior.
- Reuse the helpers in time-update, live mark-in duration tracking, single processing, batch processing, and displayed time labels.
- Add focused tests for time formatting, progress bounds, percent/fraction inputs, batch math, and non-negative duration.
- Keep dependencies, AWS-disabled policy, cloud processing, and user-facing behavior unchanged.

## Sprint 49 - Editor persistence hydration extraction
Status: **Complete**
Goal:
- Remove local-storage parsing decisions from the editor startup effect while preserving preference and recovery behavior.

Acceptance criteria:
- Add one typed helper that parses export preferences and pending project recovery together.
- Reuse the existing preference and recovery parsers rather than duplicating validation rules.
- Preserve partial preference hydration and pending-recovery behavior exactly as before.
- Treat malformed or missing persisted payloads safely as empty preferences/no recovery.
- Keep runtime-support detection and React state mutation inside `VideoEditor.tsx`.
- Add focused tests for valid persisted state, malformed payloads, and missing values.
- Keep dependencies, AWS-disabled policy, cloud processing, and user-facing behavior unchanged.

## Sprint 50 - Loaded media state resolution extraction
Status: **Complete**
Goal:
- Remove loaded-video metadata and recovered trim normalization decisions from `VideoEditor.tsx` while preserving current behavior.

Acceptance criteria:
- Add one pure helper that resolves duration, source dimensions, and normalized trim state from loaded video metadata.
- Reuse the existing trim-range normalization helper rather than duplicating bounds logic.
- Preserve recovered trim clamping to the loaded duration.
- Preserve the existing behavior that resolves an open-ended start mark to the loaded media duration.
- Keep React state mutation and media element ownership inside `VideoEditor.tsx`.
- Add focused tests for normal metadata, recovered ranges exceeding duration, and open-ended trim state.
- Keep dependencies, AWS-disabled policy, cloud processing, and user-facing behavior unchanged.

## Sprint 51 - Editor action availability extraction
Status: **Complete**
Goal:
- Remove duplicated trim-validity/action-gating rules and improve the loaded-editor layout so the video and core trimming controls remain together during editing.

Acceptance criteria:
- Add pure helpers for trim-range validity, current-clip processing availability, queue-add availability, and target-clip export availability.
- Reuse the same processing rule for the process button disabled state and the process callback guard.
- Preserve queue-add behavior for invalid/missing trim ranges.
- Preserve batch-export behavior for missing source, active processing, and empty target sets.
- Keep React state mutation, media processing, and export orchestration inside `VideoEditor.tsx`.
- On wide screens, keep the video and primary timeline/transport/mark/process controls in a sticky editing pane with transcript/export/audio/queue options in a secondary column.
- On smaller screens, place primary editing controls immediately after the video before secondary options.
- Add focused tests for valid/invalid ranges, missing source, busy state, empty/non-empty export targets, and primary-control grouping.
- Keep dependencies, AWS-disabled policy, cloud processing, and user-facing behavior unchanged.

## Sprint 52 - Primary editor control priority
Status: **Complete**
Goal:
- Keep the controls used while watching the video immediately adjacent to the video so marking clips does not require scrolling past timeline/detail fields.

Acceptance criteria:
- Place quick-jump, frame-step, and play/pause controls directly below the video.
- Place Mark Start and Mark End immediately below transport controls.
- Move timeline/playhead and exact in/out controls below the primary transport/mark controls.
- Keep Process and source metadata in the primary editing pane without changing processing behavior.
- Preserve the existing wide-screen sticky editing pane and secondary options column.
- Add focused UI coverage confirming mark controls appear before timeline/playhead and exact trim fields.
- Keep dependencies, AWS-disabled policy, cloud processing, and media-processing behavior unchanged.

## Sprint 53 - Mark controls drive playback
Status: **Complete**
Goal:
- Make the primary mark workflow require fewer clicks by coupling mark actions to the expected playback state.

Acceptance criteria:
- Mark Start records the current in-point and starts video playback.
- Mark End records the current out-point and pauses video playback.
- Play/Pause remains available as an independent transport control.
- Preserve the existing live trim-duration tracking between Start and End.
- Surface the existing playback error if the browser rejects playback after Mark Start.
- Add focused UI coverage for play-on-start and pause-on-end behavior.
- Preserve non-Error FFmpeg rejection details and recent processor diagnostics in export failure messages.
- Add focused tests for export error normalization and diagnostic fallback.
- Keep dependencies, AWS-disabled policy, cloud processing, and media-processing behavior unchanged.

## Sprint 54 - Export failure details panel
Status: **Complete**
Goal:
- Turn processor failures into actionable, copyable diagnostics directly in the editor UI.

Acceptance criteria:
- Recognize single-clip, batch, initialization/asset, empty-output, and caption-runtime export failures separately from unrelated editor errors.
- Show recognized export failures in a dedicated panel with the complete processor message preserved.
- Provide a Copy details action for easy troubleshooting/reporting.
- Use the Clipboard API when available and a DOM copy fallback for HTTP/LAN environments where clipboard access is restricted.
- Keep non-export errors on the existing general error presentation path.
- Add focused component tests for export-failure recognition, diagnostic rendering, and copy status.
- Add focused tests for Clipboard API and fallback copy behavior.
- Keep dependencies, AWS-disabled policy, cloud processing, and media-processing behavior unchanged.

## Sprint 55 - FFmpeg asset preflight
Status: **Complete**
Goal:
- Detect missing or mis-served self-hosted FFmpeg assets before initialization so export failures identify the exact local asset problem immediately.

Acceptance criteria:
- Resolve the required `ffmpeg-core.js`, `ffmpeg-core.wasm`, and `ffmpeg-core.worker.js` URLs from the current browser origin.
- Issue lightweight HEAD checks for all required assets before creating/loading FFmpeg.
- Report the exact asset filename plus HTTP status or network failure when preflight fails.
- Keep FFmpeg initialization diagnostics intact for failures that occur after successful asset preflight.
- Ensure the repository's `npm start` static server handles HEAD requests without streaming file bodies; Docker/nginx remains compatible.
- Add focused unit tests for URL resolution, successful preflight, HTTP failures, and network failures.
- Keep dependencies, AWS-disabled policy, cloud processing, and media-processing behavior otherwise unchanged.

## Sprint 56 - Preserve source container for processing
Status: **Complete**
Goal:
- Avoid presenting every source to FFmpeg as an MP4-named temporary file when the editor explicitly supports MOV, WebM, and OGG inputs.

Acceptance criteria:
- Preserve supported MP4, MOV, WebM, and OGG filename extensions when creating the temporary FFmpeg input.
- Treat source extensions case-insensitively.
- Prefer a supported filename extension over conflicting MIME metadata.
- Use the supported MIME type as a fallback when the filename has no recognized extension.
- Retain an MP4 fallback for already-validated inputs whose container cannot otherwise be identified.
- Keep output format, trim behavior, filters, audio handling, captions, and FFmpeg diagnostics unchanged.
- Add focused unit tests for extension preservation, MIME fallback, conflict handling, and generated input names.
- Keep dependencies, AWS-disabled policy, and local-only media processing unchanged.

## Sprint 57 - Explicit export stream mapping
Status: **Complete**
Goal:
- Make FFmpeg stream selection deterministic instead of relying on automatic mapping for ordinary exports.

Acceptance criteria:
- Explicitly map the primary source video stream for exports without burned-in captions.
- Explicitly map the caption-filter output video stream when burned-in captions are enabled.
- Map only the primary source audio stream and make it optional so silent videos remain exportable.
- Omit audio mapping entirely for muted exports.
- Preserve existing audio filters, AAC output, video filters, caption filters, output MP4 behavior, and diagnostics.
- Add focused unit tests for normal, captioned, muted, and captioned-muted stream mappings.
- Keep dependencies, AWS-disabled policy, and local-only media processing unchanged.

## Sprint 58 - Clip queue reordering
Status: **Complete**
Goal:
- Let users control the order of queued clips before batch/ZIP export without deleting and recreating ranges.

Acceptance criteria:
- Add Move Up and Move Down controls to every queued clip.
- Give reorder controls clip-specific accessible labels.
- Disable Move Up for the first clip and Move Down for the last clip.
- Disable reorder controls while export processing is active.
- Reorder queue items immutably and preserve the same array when a requested move is invalid.
- Make the reordered queue naturally drive batch export order and existing project recovery persistence.
- Add focused component coverage for accessible controls and boundary states.
- Add focused mutation coverage for successful, boundary, and missing-item moves.
- Keep dependencies, AWS-disabled policy, and media-processing behavior unchanged.

## Sprint 59 - Export history restore clarity
Status: **Complete**
Goal:
- Make the effect and source-file requirements of export-history restoration clear before the user changes editor state.

Acceptance criteria:
- When history is shown inside an active editor, explain that restore replaces the current clip queue.
- Label that active-editor action as Replace current queue.
- When a source-aware history entry is restored outside an active editor, explain that recovery is prepared and the named source video must be re-selected.
- Label that recovery action as Prepare queue to restore.
- Keep a distinct fallback label/guidance for older manifests without source identity.
- Preserve existing manifest download, local-only storage, recovery serialization, and restore behavior.
- Update focused component tests for both direct queue replacement and source-specific recovery.
- Keep dependencies, AWS-disabled policy, and media-processing behavior unchanged.

## Sprint 60 - Development standards documentation
Status: **Complete**
Goal:
- Make the repository's sprint process, coding expectations, testing discipline, Git/PR conventions, security constraints, and documentation synchronization rules explicit for future development.

Acceptance criteria:
- Add a dedicated development/coding standards document.
- Cover TypeScript/React practices, accessibility, error handling, tests, required validation, Git/PR conventions, architecture, security/secrets, and maintainability.
- Require backlog, roadmap, README/operational docs, and process documentation to stay synchronized with implementation.
- Link the standards from the Agile operating model and README.
- Make compliance with the standards part of the Definition of Done.
- Close Sprint 59 in the roadmap and advance the active backlog to Sprint 60.
- Do not change runtime behavior, dependencies, AWS state, or media processing.

## Sprint 61 - Extract editor persistence writes
Status: **Complete**
Goal:
- Reduce `VideoEditor.tsx` responsibility by moving browser-storage write/serialization behavior behind a typed, independently tested boundary.

Acceptance criteria:
- Extract export-preference persistence from the editor component without changing the established storage key or serialized format.
- Extract recoverable-project snapshot construction/serialization/storage from the editor component.
- Extract recovery clearing behind the same persistence boundary.
- Preserve source fingerprinting, project recovery schema, export preference shape, and local-only storage behavior.
- Ensure saved recovery snapshots do not retain mutable references to the live clip queue.
- Add focused unit tests for preference persistence, recovery persistence, snapshot isolation, and recovery clearing.
- Keep user-visible behavior, dependencies, AWS-disabled policy, and media processing unchanged.
- Keep backlog/roadmap documentation synchronized per the development standards.

## Sprint 62 - Extract editor persistence reads
Status: **Complete**
Goal:
- Complete the typed browser-storage boundary by removing raw persistence keys and hydration parsing from `VideoEditor.tsx`.

Acceptance criteria:
- Add a persistence read helper that reads the established export-preference and project-recovery keys.
- Delegate parsing to the existing hydration helper so persisted formats and validation remain unchanged.
- Remove direct storage-key and hydration-parser knowledge from `VideoEditor.tsx`.
- Preserve preference application, pending recovery behavior, local-only storage, and project recovery compatibility.
- Add focused unit coverage verifying both established storage keys and hydrated preference results.
- Keep user-visible behavior, dependencies, AWS-disabled policy, and media processing unchanged.
- Keep backlog/roadmap documentation synchronized per the development standards.

## Sprint 63 - Extract editor startup hydration mapping
Status: **Complete**
Goal:
- Remove persisted preference/recovery interpretation from `VideoEditor.tsx` by resolving startup state through a pure typed helper.

Acceptance criteria:
- Add a pure startup-state resolver for hydrated preferences and pending recovery.
- Preserve optional preference semantics, including valid zero crop positions.
- Preserve pending recovery identity and null behavior.
- Delegate startup interpretation from `VideoEditor.tsx` to the resolver.
- Add focused unit tests for complete and absent preference cases.
- Keep persistence keys/formats, user-visible behavior, dependencies, AWS-disabled policy, and media processing unchanged.
- Keep backlog/roadmap documentation synchronized per the development standards.

## Sprint 64 - Local transcription feasibility spike
Status: **Complete**
Goal:
- Determine whether useful automatic transcription can remain browser-local and zero recurring-cost before adding a model/runtime dependency.

Acceptance criteria:
- Evaluate Transformers.js + Whisper, direct ONNX Runtime Web, and whisper.cpp WASM approaches.
- Document WebGPU/WASM compatibility and progressive-enhancement requirements.
- Document model/runtime download, bundle, caching, static-deployment, memory, and long-source constraints.
- Preserve SRT/VTT import as a supported fallback and `TranscriptCue[]` as the downstream contract.
- Define the media privacy versus model-download network boundary.
- Recommend a staged prototype/benchmark/UX/integration/hardening sequence.
- Add a concrete next backlog item rather than silently implementing a transcription dependency.
- Keep AWS disabled and add no dependency, paid service, cloud transcription, or runtime behavior in this spike.
- Link the feasibility decision from the README and keep planning docs synchronized.

## Sprint 65 - Local transcription prototype gate
Status: **Complete**
Goal:
- Establish the developer-only capability and measurement boundary needed to prototype browser-local Whisper without adding production UX or silently increasing the normal editor bundle.

Acceptance criteria:
- Add an explicit public build-time developer flag that defaults off.
- Resolve WebGPU as the preferred execution path and WASM as the constrained benchmark fallback.
- Keep the prototype disabled unless explicitly enabled.
- Define a typed benchmark record covering source duration, cold model load, transcription time, execution provider, cue count, and model identity.
- Provide a deterministic realtime-factor calculation for benchmark comparison.
- Add focused tests for disabled, WebGPU, WASM, and benchmark-calculation behavior.
- Do not add a transcription runtime/model, production transcription button, source upload, cloud transcription, AWS change, or recurring cost in this boundary sprint.
- Keep planning and local-development documentation synchronized.

## Sprint 66 - Whisper prototype adapter
Status: **Complete**
Goal:
- Implement and test the inference-facing contract while preserving reproducible installs and keeping the heavy runtime/model outside the normal application path.

Acceptance criteria:
- Pin the prototype model identity to `onnx-community/whisper-tiny.en`.
- Accept an injected automatic-speech-recognition pipeline loader so runtime installation/loading remains independently reviewable.
- Pass the Sprint 65 WebGPU/WASM execution preference to the pipeline loader.
- Request timestamped transcription output and normalize valid chunks into the existing `TranscriptCue[]` contract.
- Reject disabled execution and empty decoded audio.
- Capture cold-load and transcription timing, provider, cue count, source duration, and model identity in the existing benchmark contract.
- Add focused tests for chunk normalization, disabled execution, model/provider wiring, and benchmark evidence.
- Do not hand-edit generated npm lock data, add a runtime CDN, expose production transcription UX, upload media, enable AWS, or add recurring cost.
- Keep backlog/roadmap/feasibility documentation synchronized.

## Sprint 67 - Transcription runtime loading boundary
Status: **Complete**
Goal:
- Protect normal editor startup from the experimental inference dependency before installing the heavy runtime.

Acceptance criteria:
- Add a typed asynchronous importer boundary for the Transformers.js ASR pipeline.
- Refuse to invoke the importer while the developer prototype is disabled.
- Validate that the imported module exposes the expected pipeline function.
- Keep the actual package dependency/model download outside this sprint so generated lock data remains reproducible.
- Add focused unit tests proving disabled mode never imports the runtime.
- Do not expose production transcription UX, upload source media, enable AWS, or add recurring cost.
- Keep planning documentation synchronized.

Recommended next increments:
- Continue extracting editor responsibilities behind typed helpers before adding larger features.
- Define and implement an explicit recovery schema version/migration strategy before future persisted-shape changes.
- Evaluate optional local transcription only after a browser/runtime feasibility spike.
- Continue maintenance upgrades through Renovate within the existing zero-cost/approval policy.

Assisted features remain optional. The user remains in control of clip selection, framing, timing, captions, audio, and export.


## Sprint 68 - Reproducible Transformers.js dependency
Status: **Complete**
Delivered:
- Pin `@huggingface/transformers` 4.3.0 as the experimental browser-local transcription runtime.
- Generate and commit dependency lock data through npm rather than hand-editing `package-lock.json`.
- Preserve the developer-only transcription gate, local-media privacy boundary, dormant AWS policy, and zero recurring-service-cost constraint.

## Sprint 69 - Transformers.js runtime adapter
Status: **Complete**
Goal:
- Wire the pinned Transformers.js runtime through the existing developer-only Whisper contract without coupling normal editor startup to model loading.

Acceptance criteria:
- Dynamically import the installed runtime only after the existing prototype gate is crossed.
- Adapt the broad Transformers.js pipeline result to the narrow `WhisperPipelineLoader` contract.
- Validate callable pipeline creation and normalize runtime output before it reaches transcript logic.
- Add focused regression tests for WebGPU/WASM provider forwarding, output normalization, disabled loading, and invalid runtime behavior.
- Update README and backlog/roadmap documentation in the same sprint.
- Do not add production transcription UX, source upload, AWS activation, billing, or recurring cost.


## Sprint 70 - Browser-local transcription audio extraction
Status: **Complete**
Goal:
- Prepare real local media for the developer-only Whisper prototype using the existing FFmpeg.wasm processor.

Acceptance criteria:
- Select the first audio stream and extract mono 16 kHz little-endian Float32 samples without uploading the source.
- Decode potentially unaligned FFmpeg byte buffers safely and reject empty, truncated, or non-finite output.
- Reuse the existing FFmpeg initialization, diagnostic handling, and temporary-file cleanup.
- Test the FFmpeg argument contract and sample decoding without requiring model downloads in CI.
- Keep the extraction API separate from production editor controls; browser inference/benchmark evidence is a subsequent increment.
- Synchronize README and backlog/roadmap; do not enable AWS or paid services.


## Sprint 71 - Local transcription developer harness
Status: **Complete**
Goal:
- Connect the existing browser-local FFmpeg extraction and gated Transformers.js Whisper boundaries so real browser benchmarks can be collected without exposing unfinished production UX.

Acceptance criteria:
- Orchestrate local audio extraction, dynamic runtime loading, Whisper inference, cue normalization, and benchmark result collection through one developer-only function.
- Reject disabled execution and invalid source duration before FFmpeg or model/runtime work begins.
- Keep dependencies injectable so orchestration behavior is covered without downloading model weights in unit tests.
- Add focused tests proving the WebGPU provider/model contract and no-heavy-work disabled behavior.
- Keep real benchmark measurements explicitly pending until observed in an actual browser run.
- Synchronize README, backlog, roadmap, and feasibility documentation; do not upload media, activate AWS, or add recurring cost.


## Sprint 72 - Local transcription benchmark diagnostic
Status: **Complete**
Goal:
- Make real-browser local Whisper measurements repeatable and exportable while keeping the feature developer-only.

Acceptance criteria:
- Add a dedicated developer diagnostic page that remains disabled unless the existing transcription prototype flag is enabled.
- Require an explicitly selected local video before benchmark execution; Sprint 73 later replaced manual duration entry with sample-derived duration.
- Display the observed execution provider, cold-load time, transcription time, realtime factor, and cue count from the existing benchmark contract.
- Export JSON evidence containing timestamp, browser user agent, WebGPU availability, benchmark data, transcript text, and normalized cues.
- Add Playwright coverage proving the diagnostic remains inert when the developer flag is off.
- Do not substitute ephemeral CI timing for representative macOS/Windows benchmark evidence.
- Synchronize README, backlog, roadmap, and feasibility docs; do not upload media, activate AWS, or add recurring cost.


## Sprint 73 - Sample-derived benchmark duration
Status: **Complete**
Goal:
- Ensure local transcription realtime-factor evidence uses the duration of the actual decoded audio sent to Whisper, rather than a manually entered number.

Acceptance criteria:
- Derive source duration from decoded sample count and the fixed 16 kHz extraction rate.
- Remove manual duration entry from the developer benchmark page and display measured audio duration.
- Reject empty extracted audio before model/runtime import.
- Test the derived duration and empty-audio guard while preserving disabled-mode protection.
- Synchronize README, backlog, roadmap, and feasibility notes.
- Do not upload media, activate AWS, add production transcription UI, or incur recurring cost.


## Sprint 74 - Versioned transcription benchmark evidence
Status: **Complete**
Goal:
- Make representative browser benchmark evidence reproducible and comparable instead of exporting an ad-hoc page object.

Acceptance criteria:
- Define a versioned typed evidence schema outside the diagnostic page.
- Record local source fingerprint metadata (name, byte size, last-modified time, MIME type) without storing source bytes.
- Record browser user agent and WebGPU availability alongside the exact model/provider/timing benchmark contract and realtime factor.
- Preserve transcript text and normalized cues for timestamp-quality review.
- Build immutable cue evidence and add focused unit coverage for schema content and realtime-factor calculation.
- Keep representative macOS/Windows measurements pending until actually observed.
- Synchronize README, backlog, roadmap, and feasibility docs; do not upload media, activate AWS, or add recurring cost.


## Sprint 75 - Node runtime contract
Status: **Superseded by Sprint 77 runtime compatibility fix**
Goal:
- Prevent local development from silently drifting away from the Node runtime already pinned in CI and the production-style Docker build. The original Node 20 contract was later superseded when Vercel discontinued Node 20.

Acceptance criteria:
- Add a repository-level local Node version file matching CI and Docker Node 20.20.2.
- Declare the supported Node 20 runtime range in package metadata without changing dependencies or generated lock data.
- Document the local runtime expectation in the README.
- Preserve the existing CI/Docker runtime, zero-cost maintenance policy, dormant AWS deployment, and local media processing.
- Keep benchmark measurements pending until representative devices are actually exercised.


## Sprint 76 - Docker transcription prototype flag contract
Status: **Complete**
Goal:
- Make the documented developer-only local transcription flag behave consistently when the application is built through Docker Compose.

Acceptance criteria:
- Forward `NEXT_PUBLIC_LOCAL_TRANSCRIPTION_PROTOTYPE` from Compose into the Docker build.
- Declare the matching Docker build argument/environment value before the static Next.js build.
- Keep the default disabled.
- Extend Docker smoke validation to build with the flag enabled and verify the static benchmark route reports an enabled fallback capability in headless HTTP output.
- Keep media local, AWS dormant, and recurring cost at zero.
- Synchronize README, backlog, and roadmap documentation.


## Sprint 77 - Retire stale AWS activation instructions
Status: **Complete** (PR #221; CI, Docker, and caption-runtime smoke passed)
Goal:
- Remove contradictory operational guidance that could accidentally reactivate dormant AWS infrastructure from historical auth notes.

Acceptance criteria:
- Mark historical Terraform apply/deployment instructions as non-executable while AWS is dormant.
- Retire the obsolete GitHub Actions environment snippet as an active configuration source.
- Direct any future AWS reactivation through `AWS_DEPLOYMENT.md` and an explicitly approved future sprint.
- Preserve historical architecture context without creating resources, credentials, repository variables, or costs.
- Close Sprint 76 only after its CI and Docker smoke checks are verified successful.
- Synchronize backlog and roadmap documentation.
- Restore Vercel compatibility by upgrading the runtime contract from discontinued Node 20 to Node 24 across package metadata, `.nvmrc`, GitHub CI, and Docker.
- Keep Node patch levels aligned across local development and the Docker builder; CI reads `.nvmrc` and runs a dependency-free drift check before installing packages.


## Sprint 78 - Source-bound transcription benchmark evidence
Status: **Complete** (PR #222; CI passed)
Goal:
- Prevent benchmark exports from using a source different from the file that produced the result.

Acceptance criteria:
- Snapshot the source file at run start and build a completed evidence record from that source at run completion.
- Timestamp evidence at completion rather than at download.
- Disable source replacement during inference, clear previous results when choosing a new file, and never offer stale evidence for download.
- Add UI regression coverage for running/selection transitions.
- Keep transcription developer-only, source media local, AWS dormant, and real-device measurements pending.


## Sprint 79 - Transcription benchmark evidence quality checks
Status: **Complete** (PR #223; CI passed)
Goal:
- Warn developers before malformed timing or cue metadata is used to establish local Whisper performance thresholds.

Acceptance criteria:
- Check finite positive decoded-audio duration and finite nonnegative processing timings.
- Check cue count against exported cues, and reject invalid/out-of-bounds cue timestamps from quality assessment.
- Flag missing or nonfinite realtime factor without discarding the raw evidence for troubleshooting.
- Display diagnostic-only nonblocking warnings and add focused unit coverage.
- Keep model execution developer-gated, media in the browser, AWS dormant, and representative macOS/Windows/WASM evidence pending.


## Sprint 80 - Honest benchmark result status
Status: **Complete** (PR #225; branch and post-merge CI passed)
Goal:
- Stop the developer benchmark page from labeling runs with malformed evidence as passed.

Acceptance criteria:
- A completed run with valid evidence retains the passed status.
- A completed run with integrity warnings receives a distinct warning status and actionable explanation.
- Retain raw metadata download for troubleshooting while clearly prohibiting its use for support/performance thresholds.
- Add regression tests for both valid and invalid completed runs.
- No change to browser-local media privacy, production transcription gate, or dormant AWS deployments.


## Sprint 81 - Review saved benchmark evidence locally
Status: **Complete** (PR #226; CI passed)
Goal:
- Make independently collected developer benchmarks comparable without uploading JSON or media.

Acceptance criteria:
- Import up to ten local versioned benchmark JSON files, each at most 2 MB.
- Validate schema and required nested fields before quality assessment.
- Compare source name, provider, decoded audio duration, realtime factor, and quality warnings in one review table.
- Keep local inference disabled by default; importing saved evidence must not initialize models or FFmpeg.
- Add parser tests and keep real-device benchmark measurements explicitly pending.


## Sprint 82 - Explicit benchmark import limits
Status: **Complete** (PR #227; CI passed)
Goal:
- Avoid misleading benchmark comparisons caused by silently discarded or empty selected evidence files.

Acceptance criteria:
- Reject selections above the ten-file limit rather than silently importing only the first ten.
- Reject empty or greater-than-2-MB files before starting the import and show a clear error.
- Keep earlier successfully reviewed results intact when a new selection is rejected at pre-validation.
- Add pure-helper and UI regression coverage; retain browser-local privacy, developer-only inference, and dormant AWS policy.


## Sprint 83 - Metadata-based source video diagnostics
Status: **Complete** (PR #230; branch CI passed)
Goal:
- Give creators factual source-video context before attempting expensive browser-local processing.

Acceptance criteria:
- After metadata loads, show source file size, frame megapixels, and average total file bitrate based on actual byte count and duration.
- Surface advisory warnings for source files >= 500 MiB, resolutions >= 8 megapixels/frame, or duration >= 30 minutes.
- Do not present these derived metrics as observed RAM consumption, export speed, or a guarantee of browser processing success.
- Hide diagnostics until valid media metadata is available; add focused unit tests.
- Keep existing export, browser-local media processing, dormant AWS policy, and real-device performance measurement backlog unchanged.


## Sprint 84 - Observed single-clip local export timing
Status: **Complete** (PR #232; branch and post-merge CI passed)
Goal:
- Record meaningful browser-local processing time rather than estimating speed from file size.

Acceptance criteria:
- Time only a successful single-clip FFmpeg export, using monotonic browser timestamps around processing.
- Show elapsed seconds, clip duration and observed processing-to-clip ratio; do not imply performance guarantees or RAM measurements.
- Clear previous timing on new source selection and new single-clip processing attempts; failed attempts do not produce a successful timing record.
- Add deterministic helper unit tests; retain local-only processing, dormant AWS, and no paid services.


## Sprint 85 - Observed local batch-export timing
Status: **In progress**
Goal:
- Give creators measured local batch-export duration without claiming memory usage or forecasting throughput.

Acceptance criteria:
- Capture monotonic time for the whole batch including ZIP packaging; report elapsed seconds against total duration of successfully exported clips.
- Clearly distinguish successful and failed clip counts; retain partial batch timing when a downloadable result exists.
- Do not report timing for all-failed or invalid batches, and reset prior timing on new source selections and batch attempts.
- Add tests for complete, partial, and invalid batch timing; retain browser-local processing and dormant AWS.


## Sprint 86 - Video Shorts Studio look-and-feel refresh
Status: **Complete** (PR #234; branch and post-merge CI passed; real-browser visual QA remains outstanding)
Goal:
- Replace the mismatched blue/purple landing treatment and gray editor panels with a coherent, accessible creator-focused studio interface.

Acceptance criteria:
- Establish and document product-specific tokens, hierarchy, responsive layout and typography without installing new UI runtimes.
- Restyle landing hero, video upload/drop area, editing timeline, panels and key actions while preserving existing control semantics and editor tests.
- Align title, description and theme metadata to local-first recording conversion.
- Verify CI typecheck, lint, tests and production build, then perform responsive and keyboard/contrast checks in a real browser before claiming visual QA.
- Preserve browser-local source processing, optional authentication and dormant AWS deployment safeguards.


## Sprint 87 - Keyboard-accessible studio help dialog
Status: **Complete** (PR #235 merged; branch and post-merge CI passed)
Goal:
- Let keyboard and assistive-technology users access and dismiss the studio instructions without losing their place in the editor.

Acceptance criteria:
- Opening the dialog focuses its close control; Tab/Shift+Tab remains within modal controls.
- Escape and backdrop click dismiss the dialog; focus returns to the original trigger.
- Preserve existing content, visual identity, privacy defaults, and editing workflows.
- Add regression coverage for focus management and dismissal; CI validates changes, while real-browser accessibility QA remains a separate pending task.


## Sprint 88 - Studio mobile header and transport layout
Status: **Complete** (PR #236; branch and post-merge CI passed)
Goal:
- Prevent the floating account/theme controls from visually colliding with the Studio hero, and make video transport controls usable on narrow screens.

Acceptance criteria:
- Reserve responsive top clearance for the site-wide fixed account/theme buttons without moving those controls on other routes.
- Reflow five primary transport buttons across three columns below the small breakpoint and five columns on wider screens, preserving every action/label.
- Provide at least 44px minimum touch height on primary transport buttons and add markup regression coverage.
- CI TypeScript/lint/Jest/build required; real-device viewport/keyboard verification remains outstanding.
- Preserve the approved dark studio identity, browser-local editing and dormant AWS.


## Sprint 89 - Studio timeline readability and keyboard cues
Status: **Complete** (PR #237 merged; branch and post-merge CI passed)
Goal:
- Make the key trim/seek timeline affordances visually consistent and easier to understand with assistive technology.

Acceptance criteria:
- Use the approved Studio cyan selection and lime playhead colors instead of legacy blue indicators.
- Give the three range sliders readable MM:SS.s aria-value text while preserving numeric range values and callbacks.
- Preserve the existing trim constraints and add focused regression tests for slider values and interactions.
- Maintain browser-local video workflows and dormant AWS; verify CI before merging.


## Sprint 90 - Stable nested drag-and-drop uploader states
Status: **Complete** (PR #240 merged; branch CI passed; post-merge CI was running at review)
Goal:
- Prevent the Studio upload highlight from flickering when dragging a local recording across child text and icons.

Acceptance criteria:
- Track nested drag enter/leave balance and only remove the visual active state after the pointer exits the whole drop zone.
- Reset drag state on file drop, and preserve existing picker and file-selection callbacks.
- Add regression tests covering nested events, file selection, and empty drops.
- Keep source videos local, existing studio visual direction, dormant AWS and no additional dependencies.


## Sprint 91 - Minute-boundary timestamp correctness
Status: **Complete** (PR #241 merged; branch CI passed; post-merge CI pending at review)
Goal:
- Prevent the timeline and editor time indicators from showing invalid rounded seconds such as 00:60.0.

Acceptance criteria:
- Round complete time values to tenths before separating minutes and seconds.
- Reuse the shared editor time formatter in the timeline so accessible slider values and visible labels agree.
- Add unit and component coverage for rollover boundaries, normal values, and invalid input.
- Preserve browser-local editing, UI identity, and dormant AWS deployment.


## Sprint 92 - Isolate global video shortcuts from focused controls
Status: **In progress**
Goal:
- Preserve native keyboard operation of focused buttons, links and other interactive controls in the Studio.

Acceptance criteria:
- Keep Space, arrows and I/O shortcuts active when focus is on noninteractive editor areas with a video loaded.
- Do not intercept keys from buttons, links, summary and option controls in addition to existing input/select/textarea/contenteditable exclusions.
- Add case-insensitive unit coverage across shortcuts and interactive elements.
- Keep video processing, responsive Studio design and dormant AWS policy unchanged; verify GitHub CI before merging.
