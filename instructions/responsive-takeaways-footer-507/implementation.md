# Responsive Takeaways and Footer task contract

## Authority and scope
READY. Update only the two sections in React/TypeScript with Tailwind classes. No new dependencies, shared container strategy, global typography changes, performance coordination, Git delivery or deployment. Preserve native prerender/hydration, all existing loading="lazy" / fetchPriority="low" attributes and accessibility/interaction behavior.
Parent direction: fluid section-specific sizing to the actual 2500px references; preserve readable existing 375/768 layouts. Do not retain either shared max-width cap.

Target files:
- src/components/takeaways/TakeawaysSection.tsx
- src/components/takeaways/TakeawayLedger.tsx
- src/components/takeaways/takeawayContent.ts (data authority; no content change)
- src/components/footer/SiteFooter.tsx
- src/components/footer/FooterIntro.tsx
- src/components/footer/FooterSocialLinks.tsx
- src/components/footer/FooterSignature.tsx

Keep all FIVE current Takeaways rows, exact source text and current order (Building systems; Focus & priorities; Honest answers; Decisions & growth; Customer understanding). Figma has four older rows/order; never restore that data. Preserve all existing footer social URLs/querystrings, mailto, WhatsApp Contact destination, #top, build-year expression and copy. Do not add a Home link or restore Figma destinations.

## Exact references and evidence
File: 0jfmkfc0psUttTSu13ixSy.
- https://www.figma.com/design/0jfmkfc0psUttTSu13ixSy/?node-id=352-633
- https://www.figma.com/design/0jfmkfc0psUttTSu13ixSy/?node-id=507-1623
Session: 1c603348-0a0a-45ee-9f11-4886582c9608.
High-fidelity get_design_context returned code and screenshots for both exact nodes; neither response was sparse. Exact-node metadata verified natural frame dimensions. Saved *-context.txt are high-fidelity reference evidence, not application source. Saved *-reference.png are the returned 1024px-wide visual targets (Takeaways about 1024×508; Footer 1024×397). Full-resolution screenshot URL fetch failed DNS; the already-returned inline screenshots were saved without a network retry. Never use screenshots as product assets.

## VERIFIED: Takeaways at 2500px
Frame 2500×1239. Canvas #f7f7f4; ink #14213d; muted #4a5160; rule rgba(20,33,61,.16); Do mist #e9edf0. Existing theme tokens exactly match. Geist regular/medium and Libre Baskerville italic are already imported.
- Outer padding x80, y128; usable width2340; NO max1280 cap.
- Header x80 y128 width2340 height158; heading column560. Heading Geist74/64 regular tracking-1.48; second line serif italic74/64 tracking-.74. Two lines y0 and64 within158px heading block.
- Intro relative to header x1371 y45 width852 height69, Geist27/28. Section-relative x1451 y173. Do not substitute centered equal header columns at this width.
- Header-to-ledger gap80; ledger x80 y366 width2340. Reference ledger height745 includes only FOUR older rows; use content-driven height for five current rows.
- Rail200; Don't and Do cells each1070. Heads height60 (top32/bottom8, horizontal40), serif italic uppercase22/20 tracking1.76.
- Topic Geist medium27/28; rail right24, vertical32.
- Cells horizontal40/vertical32; mark32×32; mark/text gap20; text top2; statement/detail gap8.
- Statement26/28 (Don't regular muted; Do medium ink), detail22/22 muted. Some hand-set detail lines in Building systems are23px; use 22px general metric and preserve source content wrapping naturally, not reference manual line breaks.
- Continuous Do field x1236 relative ledger (34px left of nominal Do cell start1270), y1, width1104, rounded16, extends through all rows. Separate positive card surfaces are not desktop geometry.
- Rows bottom1px rule. Fixed old row heights147/169/172/197 are results of old content; do not hardcode those heights with current five rows.
Figma component description independently specifies mobile topic → Don't block → 1px connector → Do block on mist/radius12; decorative mark28 mobile vs32 desktop. Thus current connected mobile stack is reusable.

## VERIFIED: Footer at 2500px
Actual frame2500×969, regardless misleading name "Footer — Desktop 1441".
- Canvas and text tokens match above. Frame declared padding top120/bottom40/x120, BUT actual top row/signature children are absolute and visibly positioned x71 width2387, ending x2458/right42. The actual child geometry/screenshot wins over unused nominal120 padding. NO max1200 cap.
- Top row x71 y120 width2387 height332; intro x0 width718; social x1901 width486. Large middle whitespace is real.
- Heading+statement width679 height256; heading block height176. First line74/64 tracking-1.48 y0; italic second74/64 tracking-.74 y85. Intro paragraph x0 y200 width700,28/28, two lines at reference width. Parent is slightly narrower than paragraph; avoid accidental clipping when adapting.
- Heading block to paragraph24; statement to email32. Email wrapper y288 h44; link optical x-8 with8 padding; text26/24. Preserve current actual email.
- Social rows486×72, y0/84/168; gap12, horizontal24, radius16, border1 rule, ink4% surface. Labels medium26/28. Actual instance icon slots31×31, despite generic component description mentioning24.
- Signature x71 y524 width2387 height359. Top-row bottom452 → signature top524 =72. Do not infer actual vertical spacing from unused nominal root gap120.
- Wordmark wrapper w2387 h176; text x119 y60 width2148 h199 relative wrapper, font348.4/166 weight600 tracking-10.452. Signature allows visible overflowing text within its overall clip; do not crop glyphs by copying wrapper height alone.
- Bottom bar y296 relative signature => footer y820, width2387; rule1px. Meta row y18 relative bar => footer y838, width2375 h44; copyright20/20, centered within44 target row. Bottom links gap16,44 high,padding8; Contact20/24 and Back to top20/24. Preserve dynamic year and current destinations.
- Blur ellipse geometry: mist x26 y-165 w1100 h1300; mint x1514 y-181 same dimensions. Existing SVGs include200px blur allowance on all sides (root1500×1700). Thus at2500 actual SVG boxes are mist x-174 y-365 and mint x1314 y-381. No new gradient asset is needed.

## Responsive INTERPRETATION authorized by parent
Only the two 2500px frames are supplied. No verified mobile/tablet breakpoint or interpolation exists in these nodes. Do not claim invented responsive frames.
- Reuse existing stacked Takeaways and footer at375/768, including 28px marks, 12px positive cards, topic/connector meaning and working footer targets.
- Existing structural switch1280 (80rem) is the project baseline, not a Figma breakpoint. Keep it unless runtime fit establishes a necessary local adjustment.
- At wide desktop, remove section max1280/max1200 and interpolate section-local typography, spacing and geometry between the current 1280 desktop baseline and these exact2500 endpoints. A concrete rule is t=clamp(0,(viewportWidth-1280)/1220,1), value=baseline+(reference-baseline)*t, expressed with Tailwind clamp/calc utilities. Do not apply viewport-wide scaling to other sections or scale all text as one raster.
- Current desktop baseline typography: Takeaways heading56/64 + serif52/64; intro18/28; topics18/28; statements20/28; detail15/22; heads16/20 (Don't),13/20 (Do). Footer heading56/64 + serif52/64; paragraph18/28; email15/24; social18/28; copyright13/20; bottom links15/24. Current mobile headings34/40 + serif30/40; Takeaways intro16/24, topics18/28, statements17/24, details15/22. Preserve readability rather than proportionally shrinking everything below these.
- Takeaways width is viewport minus its OWN gutters (80px at2500). Preserve useful current24px mobile/40px tablet gutters. Desktop full ledger uses200px rail + equal cells; interpolate Do-field34px overlap from current aligned start to2500 endpoint. Heading and intro placement can use fractional grid to reproduce x1371 within2340 at2500, without fixed absolute text that overflows intermediate widths.
- Footer desktop fluid gutters should reproduce x71 and right42 at2500. Current1280 baseline uses120px side gutters; interpolate locally rather than locking width1200. Intro/social can use space-between with widths growing to718/486; retain stacked layout when columns cannot fit.
- Wordmark must remain real accessible text, adapt in its own section width, reach reference348.4px at2500 and reference visual inset, remain fully visible and avoid horizontal scrolling. Current container-query wordmark technique is reusable, but its old17.283333cqw coefficient produces wrong reference size; adjust to actual new geometry. Keep footer flow content-driven at smaller widths.
- Preserve existing hover/focus/active states,44px link targets and reduced-motion behavior.

## Reusable assets (existing nonempty local files)
public/assets/takeaways-{do,dont}-{desktop,mobile}.svg. Desktop roots32×32; mobile28×28. Reuse picture sources and native root sizing.
public/assets/footer/{linkedin,instagram,facebook}.svg. Existing24×24 roots; reference instance slot31px. Preserve original SVG files/root attributes; place existing icon in a31px slot at wide endpoint without editing SVG bytes. A deliberate presentation transform may bridge24→31 while maintaining aspect ratio and root attributes.
public/assets/footer/{mist-left,mint-right}.svg roots1500×1700; unchanged existing blur artwork matches named/reference ellipse geometry. Adjust wrapper placement rather than generating/exporting duplicate assets.
No new asset required. No temporary Figma URLs in runtime code.

## Acceptance and verification
- Scope limited to above section files; original five rows, sourcecopy, destinations, dynamic year, existing assets and lazy/low attributes remain.
- At2500px compare section crops to saved targets; exact wide reference geometry/typography above is the endpoint. Takeaways total height differs because approved data has five rows; judge header/columns/style and actual five-row fit, not old four-row height.
- At1440px inspect intermediate fluid geometry and wrapping; at768/375px inspect readable stacked content. These three widths are adaptation checks, not exact Figma frame comparisons.
- At all four widths: no horizontal overflow, overlap, clipped paragraph/wordmark, truncated content, misaligned positive field, missing marks/icons, or broken keyboard/link behavior. Check asset effective geometry and section boundaries.
- Run project typecheck and production build once for resulting state; test command exists (node --test tests/*.test.mjs); parent chooses required relevant existing tests. Do not add implementation-mirroring tests.
- Independent Verifier uses visual-qa skill for reference comparison. Implementer consumes this contract and context artifacts; no further canvas exploration needed.

## Execution pointer
Implement responsive Takeaways and Footer only using this contract, high-fidelity takeaways-context.txt/footer-context.txt and saved reference PNGs in instructions/responsive-takeaways-footer-507/. Required available skills: figma-use and figma:figma-design-to-code when consulting Figma, asset-handling for asset presentation. Reuse exact local assets, preserve all source content/URLs/lazy attributes, avoid general container caps, hit2500 reference endpoint and verify375/768/1440/2500. Return changed files and attributable checks; no Git/deploy. No material blocker remains; smaller-width adaptation is explicitly parent-authorized interpretation.


## Current-link correction during integration
Actual canonical ventureData.ts at2026-11-03 has five real company URLs and three # destinations, with zero task Gitdiff. ERP https://www.aurtxerp.com/ and Trenvo https://www.trenvomedia.com/ were already configured before this task. Preserve those alongside Automation/Assistant/Hazelift; Katron/Tusimo/HAUST remain#. Earlier task messages/memory saying three real/five# are superseded by actual source. Existing native test's historical five# fixture is corrected tothree and assertions add the two existing URLs. No application destinations change.
