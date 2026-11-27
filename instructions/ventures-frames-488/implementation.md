# Venture frame replacement contract

Status: design mapping READY; asset acquisition BLOCKED in research shell by DNS. No source files changed or dependencies installed. This package contains eight high-fidelity contexts, screenshot metadata/URLs, and local SHA256 inventory. Screenshot PNG download failed with curl error 6; screenshot images were nevertheless visually inspected inline from design context. No screenshot binary is saved.

## Scope and authoritative sources

Replace venture carousel imagery using only file `0jfmkfc0psUttTSu13ixSy`, frames in manifest.json. Preserve all existing company URLs, text, card order, and carousel behavior. Source target: src/components/ventures/ventureData.ts and public/assets/ventures/slides/. Actual repository remains authoritative for concurrent changes.

Use manifest.json for left-to-right slot order, exact child node, temporary download source, intended destination and crop geometry. Context files provide exact generated image classes. The frame itself is a contact sheet, not a production asset. Never use screenshots or temporary URLs at runtime.

Counts: automation 3, assistant 3, ERP 3, Katron 2, Tusimo 3, Trenvo 3, HAUST 3, Hazelift 2 = 22 positions, 21 unique sources. Tusimo positions 1 and 2 reference the same source and must reuse one local file. Position 3 in that supplied Tusimo frame visibly contains a Trenvo Media social post and is named accordingly; preserve the explicitly supplied frame placement unless the human changes it.

## Acquisition and reuse

Existing local inventory has 20 PNGs (2,3,3,2,2,3,3,2 respectively), with hashes in existing-assets.json. These files were not established as exact matches; do not assume identity from numbered filenames. Compare each authoritative downloaded PNG hash with inventory/current files before overwriting or creating duplicates. Reuse verified identical assets. Download using curl -f -L as instructed in context responses; sources expire after seven days. Reacquire exact node context only if URLs expired. Do not transform, optimize, or recompress the PNG originals. Duplicate Tusimo source uses the same local src twice. Manifest destination tusimo/03.png holds its third slot, deliberately avoiding duplicate tusimo/02.png acquisition.

## Crop

Most supplied image slots are 550x518. Katron second and Tusimo first/second are 550x510; ERP first is 590x518. Their screenshot crops are authoritative. Preserve exact image classes recorded per slot, especially ERP first image width116.1%, left-9.49%, height99.95%, top0.02%; automation third height106.18%, top-3.09%; automation second and assistant/ERP/Hazelift use the precise near-full offsets in manifest. Other slots use centered object-cover. Existing framed crops assume a 674x479 artwork frame and are stale for these new assets: inspect the existing renderer and adapt its crop handling so supplied slot proportions/crops are faithfully retained inside the established responsive card. Do not mechanically retain old giant assistant zoom or HAUST140.71% crop. Outer contact-sheet white gaps and coordinates are not carousel spacing requirements.

## Favicon

Verified local index.html has no rel=icon. The single corrected escalated canonical HTML request succeeded and declared `/icon.svg?81bc7b24da0998f7`. Exact official source `https://www.hasnainali.co.uk/icon.svg?81bc7b24da0998f7` returned HTTP200, image/svg+xml, valid SVG root, viewBox0 0 64 64. Verified copy: instructions/ventures-frames-488/original-icon.svg; evidence: favicon-evidence.json and favicon-links.txt. Appearance established from SVG: dark rounded square, white H monogram, blue underline. Reuse this original favicon instead of the approved fallback. Canonical HTML evidence is saved as canonical-favicon-source.html. Favicon integration belongs to separate index owner; no application source modified by research.

## Checks and skills

Required implementer skills: asset-handling; figma-asset-export for any new exact-node export; figma-use and figma-design-to-code only if renewed design inspection needed. Final verifier should use visual-qa. Verify all 22 slots, 21 unique source identities, existing URLs, no broken image requests, local nonempty PNGs and no temporary runtime URLs. Verify representative mobile/tablet/desktop card views and all carousel transitions; confirm duplicates and Tusimo social post remain in supplied positions. Check source formatting/build using existing project commands; no dependency installation required.

Execution pointer: consume implementation.md, manifest.json and relevant context-488-*.txt; compare existing-assets.json/current files before acquisition; restore exact supplied imagery/crops within existing venture renderer, preserve URLs, and return actual acquisition/hash and runtime evidence. Shell DNS is a material acquisition limitation until an available authorized network path works; do not retry unchanged failures.

## Parent contract and human decision (2026-10-26)
Human explicitly chose KEEP SUPPLIED FRAME ORDER, including Tusimo's duplicate first/second and Trenvo Media third post. Exact supplied imagery and crops are authorized; no deduplication of playback positions or cross-brand reassignment.
Additional authorized changes in this task: center Ventures heading across viewport; make whole card a native company link, retaining arrow as decorative affordance and a separately usable pause control; smooth opacity/caption entrance with cubic ease and reduced-motion guards. Preserve existing independent autoplay/geometry/mobile default overlay and actual three confirmed company URLs plus five # values.
Splash changes: initial HTML single overlay now large three-digit readiness counter only (000 through099 cap,100 on readiness),320ms completion/200ms hold/1.6s upward reveal. Reduced motion skips counting/lift. Preserve approved prerender/hydration, no-JS readable fallback, existing boot/readiness/restoration/fail-open8s/12s safeguards and cleanup. Current tests10/10 PASS after numeric splash. Previous favicon recovered from canonical HTML and verified; reuse exact original-icon.svg bytes as public/favicon.svg, linked from index head. Evidence: favicon-evidence.json. This supersedes the provisional HA fallback.
Independent final review must check source/build/tests plus actual desktop/mobile/tablet Ventures/images/crops/full-card links/pause semantics/overlay, favicon HTTP resolution and numeric splash lifecycle (including100 then slower lift, reduced motion and fail-open). Reuse unchanged autoplay geometry evidence proportionately; check new image slots actually load. No Git/deployment/dependency or unrelated architecture change.

