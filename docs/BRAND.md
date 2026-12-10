# Video Shorts Studio — visual identity

## Direction
**Production desk, not a marketing template.** A focused editing workspace for creators handling their own footage: strong editing hierarchy, a recognizable upload surface and minimal visual noise. The identity refresh is a designer-selected direction, not an approved customer-provided logo or a rebrand of the repository. The existing favicon remains in place.

## Palette and usage
| Token | Value | Role |
| --- | --- | --- |
| Ink | `#0b111c` | Page background |
| Canvas | `#172234` | Editor panel |
| Raised surface | `#202f43` | Secondary controls |
| Lime | `#c9fa72` | Main actions, positive emphasis and focus |
| Cyan | `#7bdbe9` | Secondary emphasis |
| Primary text | `#f2f6fa` | Text on dark panels |
| Muted text | `#afc0cf` | Guidance and supporting content |

The studio-specific styles are scoped to `.studio-shell` and `.studio-workspace` in `src/app/globals.css`; modal content deliberately remains light. Existing sign-in and account UI are outside this scope.

## Typography and assets
Use system-safe Helvetica Neue/Arial for interface text and condensed Arial Narrow fallbacks for marketing display. No new proprietary fonts, imagery, icon packs or third-party dependencies were introduced. Hero iconography uses the existing licensed Heroicons dependency. The film-frame monogram is a styled instance of an existing icon, **not** a new approved logo asset.

## UX / accessibility contract
- Source-video dropzone remains an actual native file input with a visible keyboard focus state.
- Primary editor tasks retain their existing behavior and accessible labels.
- High-contrast focus ring and reduced-motion styling are scoped to the studio.
- Responsive layouts use existing Tailwind breakpoints; editing panels flow into one column at narrower widths.
- Instructions are still available from the hero; modal has dialog labeling.

## Component selection
**Retain Tailwind CSS 4 and current React components.** daisyUI, HeroUI, AlignUI and Ant Design were considered but bring additional styles or dependencies to controls that already work. No framework migration is justified by this visual-only increment. Avoid generic cross-project branding.

## Verification
CI typecheck, lint, unit tests and production build must pass. Real browser visual QA at 390, 768, 1024 and 1440 px; keyboard-only navigation; modal focus behavior; form contrast; light/dark theme switching; and video export workflows remain follow-up checks until executed. Do not mark them passed based on appearance of the source code alone.

## Studio instructions keyboard behavior (Sprint 87)
The help dialog moves focus to its Close control, contains Tab/Shift+Tab navigation, closes on Escape or backdrop activation, and restores focus to the previous control. Automated coverage is required; actual browser and screen-reader verification remain pending.

## Narrow-screen studio layout (Sprint 88)
Reserve space above the Studio hero for the existing global account and appearance controls. Display video transport actions in three columns at narrow widths and five at the small-screen breakpoint; give each at least 44px target height. The studio palette and layout grammar remain unchanged. Responsive device testing remains unverified until executed.

## Timeline interaction style (Sprint 89)
The source timeline uses lime for the playhead and cyan for the selected trim range, consistent with the approved Studio identity. The Playhead, Trim start, and Trim end sliders expose human-readable minutes/seconds as accessible value text while retaining their numeric seconds and keyboard controls. Real browser screen-reader and viewport checks remain outstanding.

## Upload drag feedback (Sprint 90)
Keep the existing lime/cyan active-drop styling steady when a dragged recording passes over nested text and icon elements. The entire upload zone is the interactive target; clear active feedback when leaving it or dropping a file. Browser-local file selection is unchanged; real-browser drag-and-drop validation remains pending.

## Keyboard shortcut isolation (Sprint 92)
Global video shortcuts remain available while focus is on noninteractive editor surfaces, but they must not override native button, link, disclosure, form or other interactive controls. Test case-insensitive element names and keyboard events before merging. Real keyboard navigation and screen-reader QA remain pending.
