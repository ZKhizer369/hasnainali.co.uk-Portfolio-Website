# Ventures carousel task contract

## Objective and scope
Replace the eight Ventures link rows with eight independent autoplay image carousel cards. Edit only src/components/ventures/ and required public/assets/ventures/slides/ assets. Keep existing section heading and id. Preserve other work. Do not change SEO, Journey, architecture, shared useMotionEnvironment.ts, dependencies, Git, or deployment.

## Authority
Human requirements override Figma's adjacent slide peeks, fixed 479px height, and historical component documentation. Desktop: two columns × four rows; two complete card rows must fit viewport height once heading scrolls away. Root approved height interpretation: calc((100svh - row-gap) / 2), with short-screen content fit. Mobile: all eight in one column. No adjacent image visible at rest, smooth sliding, each card cycles independently. Hover reveals dark overlay, business title, description and circular arrow website link smoothly. Keyboard focus reveals it too. Mobile/coarse pointers show overlay/content by default. Respect reduced motion; avoid autonomous sliding when reduced motion requested.

## Existing implementation and reuse
- src/components/ventures/Ventures.tsx owns section/header/list.
- src/components/ventures/VentureItem.tsx owns individual rows; replace row behavior with card behavior.
- src/components/ventures/ventureData.ts owns names, descriptions, URLs and must become the clearly editable slide configuration.
- Existing logos are NOT carousel pictures. No slide files currently exist.
- React/TypeScript, Tailwind4, Motion14 installed. src/styles.css supplies Geist, Libre Baskerville, canvas #f7f7f4, ink #14213d, ease-fluid cubic-bezier(0.22,1,0.36,1). No new dependencies.

## Verified Figma facts
https://www.figma.com/design/0jfmkfc0psUttTSu13ixSy/?node-id=216-169
Section natural1440×2244, background #f7f7f4. Heading inset80 desktop, 56px Geist regular/64px line height/-1.12px tracking; italic Practical Growth uses Libre Baskerville. Header then64px gap to full-bleed grid. Grid has4px horizontal/vertical gutters, square card corners. Individual Figma windows718×479, slide width674 plus4px gap creates a peek; remove peek per human instruction.
Order: Automation, Digital Assistant, ERP, Katron, Tusimo Ads, Trenvo, HAUST Technologies, Hazelift.
Only Automation in target contains a finished caption overlay. Actual source instance rendering is the authority over stale component descriptions mentioning placeholders/radii/mobile About accordion. No accordion required.
Automation overlay: linear-gradient(176.542583deg, rgba(20,33,61,.3)0%, rgba(20,33,61,.3)20.856%, rgba(20,33,61,.6)46.347%). White caption bottom32px/left32px, width440px, title28px/32px/-0.14px tracking, description22px/28px at88% opacity, gap8px. Circular link48px, top24px, inset24px from visible slide edge, canvas fill,20px northeast arrow. Screenshot confirms WHITE caption and LIGHT button; individual child context has mismatching fallback token values, do not use its navy fallback.
Exact Automation description: Residential and commercial automation for smarter homes, offices and lifestyle spaces.
Interpretation approved by Root: other seven retain existing source names/subtitles because finished captions absent. Adapt typography/insets to smaller cards for readable uncut content.

## Assets and crops
assets.json lists20 exact official Figma image URLs and exact intended public paths. URLs are temporary (7 days). Context/<company>.tsx.txt records original per-card image slots, crop math and backdrop colors. Use these as design evidence, never ship prototype code or temporary URLs.
Unique image counts: automation2, assistant3, erp3, katron2, tusimo2, trenvo3, haust3, hazelift2. Automation third Figma slot repeats second source; use two unique slides.
- automation: both cover.
- assistant:01 cover on #0a0c0b;02 contain on #f2f4f3;03 crop image width452.9%,height396.31%,left-188.72%,top-254.5%.
- erp:01 cover;02 near exact full-slot raster (99.98% width99.92% height, white);03 contain on #f5f7fb.
- katron:01 full slot;02 contain on #0e1116.
- tusimo:01 full slot;02 contain on #050c1e.
- trenvo:01 full slot;02/03 contain on #070b26.
- haust:01 fullwidth, imageheight140.71%, top-left anchored;02 contain #071330;03 contain #06102a.
- hazelift:01 imagewidth106.71%,height100%,left-3.35%;02 contain #c3c8ce.
Preserve intended artwork identity/crop; adapt geometry to user-required card aspect. Do not substitute generated/stock/logos.
Acquisition remaining: Research cannot write public assets under its role boundary. Download all20 to manifest paths using official context instruction curl -L. Initial shell curl screenshot failed DNS www.figma.com; network-enabled execution may be required. Connector inline screenshot succeeded; visual references authentic artwork. Verify each file nonempty/readable, dimensions and visual slot identity before calling assets verified. The manifest verifies sources, not local files.

## URLs
Preserve exact existing source URLs: automation https://www.aurtxautomation.com/; assistant https://www.aurtxdigital.com/; hazelift https://www.hazelift.com/. ERP, Katron, Tusimo, Trenvo, HAUST stay #. Do not take ERP URL from Figma. Only arrow/visit link navigates, photos are not full-card links. External URLs open new tab with noopener noreferrer. Report exact source config lines and image folder/file names in final handoff.

## Acceptance and verification
1. All8 correct order; desktop2columns4rows, two card rows fit viewport; mobile1column all8.
2. Each card advances its own2or3 images; observe at least two transitions, including wrap, no next-slide peeking at rest or blank wrap.
3. Hover/focus smooth dark reveal title/description/arrow; mobile and coarse-pointer content visible by default; text never clipped.
4. Keyboard links accessible/named, focus visible; preserve URL values and no invented site destinations.
5. Reduced motion has static/non-sliding presentation and no inappropriate autoplay.
6. All20 assets downloaded and verified against relevant Figma slot; no temporary URLs/runtime broken assets.
7. Run npm run build once after changes. Independent visual verification at representative mobile/tablet/desktop and short desktop height, normal/reduced motion and coarse pointer. Restrict QA to Ventures; note unrelated baseline issues.

## Required skills and execution prompt
Skills: asset-handling for acquisition/integration; figma-design-to-code because implementing Figma; visual-qa for final visual fidelity. figma-use needed only if a material missing design fact requires new Figma inspection; current contexts suffice.
Execute the contract in this file, consuming assets.json and context/*.tsx.txt. Acquire and verify assets first; implement scoped Ventures replacement; preserve approved source data/URLs and project tokens; verify acceptance above. Return changed files, checks/evidence, exact config line numbers, image paths and remaining limitations. No routine approval gate within authorized implementation.

