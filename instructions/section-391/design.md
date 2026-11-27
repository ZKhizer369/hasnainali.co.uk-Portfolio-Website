# Footer 391:1005 — execution contract

## Scope and sources
Implement the exact requested footer after `ConnectSection` in `src/main.tsx`, rendered outside the closing main element as a semantic page footer. Authoritative target: https://www.figma.com/design/0jfmkfc0psUttTSu13ixSy/Portfolio-website?node-id=391-1005 . High-fidelity context: `instructions/section-391/figma-context.txt`; visual target: `instructions/section-391/reference.png` (reference only, never a production image). Context returned full code, screenshot, component states; not sparse. Metadata confirms 1440 × 843 desktop frame. No other frames inspected.

Preserve existing sections, cursor, CTA and shared Particles boundary (Perspective/About only). Use a bounded footer component and project Tailwind/token conventions. No dependencies, unrelated edits, Git or deployment. All destinations remain `#` per task authority, even though Figma layer names contain real destinations. Do not turn those names into new routing requirements.

## VERIFIED desktop facts (pixels at 1440)
- Base #f7f7f4, primary #14213d, secondary #4a5160, rule rgba(20,33,61,.16); existing canvas/ink/muted/rule tokens match. Geist and Libre Baskerville already imported in `src/styles.css`.
- Footer padding top 120, horizontal 120, bottom 40; main vertical gap 120. Top row x120 y120, 1200 × 284. Intro width588, social column x834 y120 width486. Space between columns126.
- Heading: `Let's build` Geist400 56/64 tracking -1.12; next line `what matters.` Libre Baskerville400 italic52/64 tracking -.52. Heading box128 tall. Statement 24 below heading, width486, Geist40018/28: `Exploring ideas, building businesses, and connecting with people who see possibilities worth pursuing.` It wraps to two lines in screenshot.
- Email target y360 height44, follows statement by32; label `contact@hasnainali.co.uk`, Geist40015/24 muted. Wrapper width175; link x-8 with padding8 so visible text aligns to intro left.
- Social row labels LinkedIn, Instagram, Facebook. Column gap12; each486 ×72, padding24, radius16. Label Geist50018/28 primary; exact24 ×24 SVG at right. Base surface primary at4% opacity, border1 rule.
- Social component documentation: hover surface8%, primary border32%, icon nudges4px left (right padding28); focus2px ring outside2px canvas gap. Component says opens in new tab; retain safe rel for external targets when applicable. Nav documentation: 44px target, hover primary+underline, pressed accent.
- Signature x120 y524, width1200 height279. Wordmark container height154. Text `HASNAIN ALI`: Geist600207.4/166, tracking -6.222, x-16.5918 y-6.4277 relative to container. This optical inset is intentional. Text source width1234; avoid clipping the visible letters.
- Bottom bar starts y742 (64 below wordmark container). Separator1px, then gap16. Meta row y759 height44 width1208 (optical right extension8). Copyright `© 2026 Hasnain Ali.` Geist40013/20 muted; layer name specifies dynamic year.
- Bottom links group width271, gap16. It includes an EMPTY Home target width57, then Contact target71 and Back to top ↑ target111. Home has no visible label in context or screenshot: preserve the visual blank, do not invent visible Home text. Visible labels15/24, padding8 and height44. Contact and Back to top sit at right.
- Background mist source node394:1026: logical1100 ×1300 at x-560 y-260; expanded SVG bounds200px on each side, actual asset1500 ×1700 at x-760 y-460. Mint node394:1025 same logical bounds at x900 y-260; actual asset at x700 y-460. Grain is just white fill1% over entire footer. Keep decoration behind content and contained in footer to avoid page horizontal overflow.

## Exact local assets
All five supplied URLs downloaded unchanged and parsed as SVG; all files nonempty. Hash comparison found no exact matching public/assets SVG, including existing About social glyphs and hero fields. Copy these into an appropriate footer folder under public/assets during implementation; never use temporary URLs or redraw.

| Package asset | Source URL suffix (https://www.figma.com/api/mcp/asset/) | Root size | Slot |
| --- | --- | --- | --- |
| assets/linkedin.svg | 3317f5d9-68e3-4b37-a101-460dc697c5ab.svg |24×24|LinkedIn icon|
| assets/instagram.svg | 2c0b2a39-0196-44aa-9389-05b24b613569.svg |24×24|Instagram icon|
| assets/facebook.svg | b44e0c2b-a749-4855-9b3b-ce30987de6b6.svg |24×24|Facebook icon|
| assets/mist-left.svg | 27fd6f53-a0cb-4a62-839c-789c29171feb.svg |1500×1700|left field|
| assets/mint-right.svg | 9437a5de-d775-47dd-9150-5e363e6f3380.svg |1500×1700|right field|

Paths above are relative to `instructions/section-391/`. Preserve SVG root dimensions. Logical ellipse size and SVG expanded bounds differ: reproduce expansion, not a squeezed1100×1300 image.

## Interpretation and unknowns
Only desktop supplied. Responsive adaptation is task-authorized interpretation: natural stacking, readable scaling, no horizontal page overflow, established40rem/80rem breakpoints; preserve order, copy and all assets. Scale wordmark to available width while retaining optical alignment. No entrance/scroll animation is specified; do not invent motion. Background containment and semantic footer/link markup are implementation adaptations, not verified Figma layout facts. Real routing is outside scope; placeholder # applies to all links including email and back-to-top.

## Acceptance and checks
Match1440 desktop reference geometry, typography, copy, backgrounds and icons; append after CTA without regressions. Preserve the empty Home slot visually; it may be aria-hidden decoration instead of an unnamed focusable link. Use an accessible footer heading, meaningful social link names, decorative SVG alt="", visible focus and44px targets. Dynamic copyright uses current year (2026 now).

Run npm run build (includes TypeScript), inspect affected footer at1440 desktop plus representative tablet/mobile (e.g.768 and390), ensure no page overflow and correct scaled wordmark. Compare only footer against reference. Verify each of five actual asset callsites and rendered geometry; check social hover/focus states and keyboard access. Independent Verifier must judge actual rendered result and report any runtime evidence limitation. No source implementation or build was performed by Research.

## Next-stage prompt
Implement the footer specified by `instructions/section-391/design.md`, consuming its `figma-context.txt`, `reference.png` and five `assets/*.svg`. Reuse existing stack/tokens/fonts, append a bounded component after ConnectSection, preserve surrounding behavior, and retain # destinations. Required execution Skills: asset-handling for exact local asset integration; figma-design-to-code guidance applies to saved context (no new Figma queries needed). Visual verifier uses visual-qa. Follow desktop facts, explicitly interpreted responsive guidance and acceptance/checks above. Return exact changed paths and current build/runtime evidence; no Git delivery. Readiness: READY, no material blockers.
