# Product Backlog

This backlog is the active, prioritized work queue for Video Shorts Editor. Completed sprint history is recorded in [IMPROVEMENT_ROADMAP.md](IMPROVEMENT_ROADMAP.md). Process and quality gates are defined in [AGILE_PROJECT.md](AGILE_PROJECT.md).

## Priority order

| Priority | Item | State | User value / outcome | Acceptance summary |
| --- | --- | --- | --- | --- |
| P0 | Apply Sprint 42 profile CORS Terraform change | Blocked — manual approval/deployment required | Makes the merged profile fix live in API Gateway | Run the explicitly authorized/manual Terraform apply; automated AWS deployment remains disabled |
| P1 | Sprint 77 — runtime compatibility + stale AWS instruction cleanup | Done — PR #221 merged and CI/Docker/caption checks passed | Keeps local, CI, and Docker builds reproducible on Node 24 while preserving dormant-AWS safeguards | Match package.json, .nvmrc, Docker, and Node-powered workflows; add drift check; retain historical AWS notes as non-executable |
| P2 | Record representative local Whisper benchmark evidence | Ready — import safeguards merged; real-device measurements pending | Establishes measured support/performance evidence before production UX | Run the diagnostic on representative real media in Chromium/macOS and Chromium/Windows, plus WASM fallback where practical; retain observed evidence and support thresholds without inventing measurements |
| P3 | Maintenance/dependency upgrades | Ready | Reduced security/maintenance drift | Renovate-compatible upgrades pass existing validation and do not reactivate dormant AWS deployment |
| P3 | Performance profiling for larger source files | In progress — Sprint 85 observed batch-export timing | More predictable behavior on long/high-resolution video | Measure browser memory/processing bottlenecks and capture actionable thresholds before optimization |

## Backlog constraints
- AWS deployment remains disabled.
- No recurring paid service or cloud media-processing dependency is added without explicit approval.
- Source video and transcript workflows should remain local unless a future sprint explicitly changes that product principle.
- Human review remains authoritative for assisted clip suggestions.
- Large features should be split into independently useful increments.

## Refinement notes
The backlog is intentionally concise. When an item is selected, its pull request/roadmap sprint entry should include detailed acceptance criteria, non-goals, risks, and validation targets. New discoveries should be added here rather than silently expanding an active sprint.

## Visual refresh
- **Merged (PR #234):** Distinctive Video Shorts Studio visual refresh — production-desk hero, cohesive editing surfaces, accessible upload state and component styling (see `docs/BRAND.md`). Keep existing editor behavior and auth flows unchanged; require CI and real-browser visual QA before release.

- **Done (Sprint 87, PR #235):** Keyboard-accessible studio help dialog; CI passed. Real-browser accessibility review remains pending.
- **Done (Sprint 88, PR #236):** Mobile Studio hero clearance and responsive five-action transport controls; CI passed. Real viewport and touch testing remains pending.
- **Done (Sprint 89, PR #237):** Timeline Studio-color alignment and screen-reader-readable time values for seek and trim sliders; CI passed.
- **Done (Sprint 90, PR #240):** Stable uploader drag feedback; PR branch CI passed.
- **Done (Sprint 91, PR #241):** Correct minute-boundary timestamp rollover across editor and timeline; branch CI passed.
- **In progress (Sprint 92):** Prevent global video keyboard shortcuts from overriding focused controls and links.
