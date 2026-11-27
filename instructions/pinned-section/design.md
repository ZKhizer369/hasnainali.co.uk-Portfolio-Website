# Journey section contract

Source: https://www.figma.com/design/0jfmkfc0psUttTSu13ixSy/Portfolio-website?node-id=247-423

Evidence: figma-response.txt is the exact high-fidelity response (including authored shader source); figma-metadata.xml records exact geometry; figma-reference.png is the returned visual reference, not an implementation asset. Screenshot download DNS failed; the identical initial response's embedded PNG was saved locally instead.

## Verified design

- Section name: Section 04 — The journey so far; node 247:423, 1440×1755. This is a tall static ledger, not evidence of the requested animation.
- Background #f7f7f4; primary ink #14213d; secondary #4a5160; rules rgba(20,33,61,0.16), 1px bottom borders after chapters01–04.
- Header rail x151 y57 width1138 height194. Heading x432 y89 width577 height64: “The journey so far.”, Libre Baskerville bold italic 64px/64px, tracking -0.64px, center aligned. Quote x527 y178 width387 height48: “Every stage added a system, a skill, and a standard.”, Geist regular 24px/24px, secondary, centered.
- Chapters wrapper x80 y322 width1343. Visual order is 01,02,03,04,05; tree order places05 before04 and must not determine sequence.
- Chapter date typography Geist bold 64px/71px, tracking -1.28px; chapter02 date has79px leading. Metadata layer names mention Azonix, but actual rendered font and high-fidelity context establish Geist bold. Do not infer font from layer names.
- Titles Geist medium18px/28px primary; fact/entry lines Geist regular18px/28px primary. Detail and role years Geist regular15px/24px secondary. Chapter04 concurrency note Geist medium13px/20px secondary.
- Content stack gap12px. Roles/ledger row gap8px; year column96px and gap16px before entry.
- Static ledger date left insets mostly85px from wrapper; content inset280px. Chapter03 date inset74px; chapter05 inset68px. Individual source chapter heights216,275,314,261,363px. These are ledger geometry evidence, not mandatory offsets for new centered presentation.

## Exact content and sequence

1. Date `2016-2020`; title `01  Engineering foundation`; fact `BS Mechanical Engineering · NUST, Pakistan`; detail `Four years of engineering fundamentals: systems design, thermodynamics, manufacturing and automation.`
2. Date `2021-2022`; title `02  International education`; fact `MS Automotive Engineering · University of Hertfordshire, UK`; detail `Postgraduate study in advanced automotive systems, powertrain engineering and vehicle dynamics.`
3. Date `2022-2023`; title `03  UK engineering experience`; rows in order: `2022` / `Planning Engineer · Stellantis, Ellesmere Port`; `2022–2023` / `Change Management Engineer · Jaguar Land Rover, Halewood`; `2022` / `Lean Six Sigma Green Belt`. Detail: `Production process planning and workflow optimisation; managing engineering change, cross-functional coordination and structured problem resolution.`
4. Date `2022`; concurrency note `2022 · at the same time as chapter 03`; title `04  Education and perspective`; fact `Teaching · primary to A-level, UK`; detail `Taught students from primary level through A-level across schools and colleges in the UK.`
5. Date `2022 Onwards`; title `05  Entrepreneurship`; ledger rows in order: `2022` / `Founder, Tusimo Ads`; `2023` / `Co-founder, Hazelift Ltd, Liverpool`; `2025` / `Founder, AURTX Automation, AURTX Digital Assistant and Trenvo`; `2026` / `Founder, HAUST Technologies`.

## Human requirements and adaptation

Append after Ventures. Stage100vh, pinned while scroll drives each complete chapter LEFT→CENTER→dwell→RIGHT. Next chapter enters only after prior exits; after fifth exits right resume page scroll. Reverse naturally with backward scroll. Smooth motion. LightTunnel loops continuously at geometric stage center; root owns its separate approved source/parameters. Explicit current human library and center instructions override conflicting tool-generated ShaderFill implementation instructions. Preserve header/content/fonts/colors while adapting the static ledger to centered stages. Root has selected fixed section header above chapters centered in remaining space; responsive fit must be established by rendered verification.

## Reuse and boundaries

- Existing src/main.tsx composes Hero, HeroFooterBand, Ventures in that order; insert new independently composed section after Ventures. Preserve previous user changes.
- src/styles.css defines matching canvas/ink/muted/rule and Geist/LibreBaskerville tokens. Existing imports cover Geist400/500/600 and LibreBaskerville400italic; installed packages contain Geist700.css and LibreBaskerville700-italic.css. Import required actual weights rather than synthesizing bold.
- No image/SVG asset is used by target content. No public/assets candidate is required or should be repurposed. Background is separately researched runtime source, not a static exported image.
- React19, TypeScript7, Tailwind4, Motion14 already installed. No additional pinning dependency is established by this research.
- Keep new section modular, reuse existing tokens, preserve Ventures and existing hero/link/splash behavior. No unrelated refactor or delivery action.

## Acceptance and verification

All five exact chapters render in numbered visual order. Pin/dwell/exit/release/reverse behavior matches human instruction. Stage remains fullviewport; background center remains geometric center. No clipped or overflowing chapter content at representative mobile/tablet/desktop widths; long chapter03/05 entries and short viewport height require attention. Compare header/colors/type/content against saved reference while accounting for explicitly changed presentation. Check actual rendered background and continuous loop; source inspection alone does not establish it. Run npm run typecheck and npm run build once for final implementation state. Required implementer skills: figma-use and figma:figma-design-to-code; verifier visual-qa for requested fidelity. Separate background handoff may add necessary skills/checks.

## Readiness

Design/content preparation READY. Animation architecture and exact LightTunnel source/props remain owned by parallel research and root integration. No design content unknown remains. No mobile Figma target was supplied; responsive fit is an implementation adaptation, not a verified source breakpoint.
