# Final section and responsive/timing corrections — READY

## Contract

Append Business Takeaways after About. Correct Perspective manuscript stacking when narrow; adjust spacing across Perspective/About/Takeaways; delay and separate About text entries so horizontal scroll motion is noticeable. Preserve copy, existing assets, normal flow, section anchors, live reduced motion, shared Particles across Perspective/About only. Links remain # unless supplied. No dependencies, Git delivery, deployment or unrelated refactors.

## Verified Figma evidence

Exact targets inspected with high-fidelity get_design_context and returned screenshots (neither response sparse):
- Desktop https://www.figma.com/design/0jfmkfc0psUttTSu13ixSy/Portfolio-website?node-id=352-633
- Mobile https://www.figma.com/design/0jfmkfc0psUttTSu13ixSy/Portfolio-website?node-id=317-653
- Exact copy, node IDs, asset URLs, layout, styles and component documentation: desktop-context.txt and mobile-context.txt in this directory. Visual targets: desktop-reference.png and mobile-reference.png. Screenshots are references only, never production assets. Figma session 5243d5be-c272-4185-ab81-4903482ab650.

Desktop: canvas #f7f7f4; section horizontal80/vertical128 padding; header-to-ledger80 gap. Heading Geist400 56/64 tracking-1.12 and Libre Baskerville400 italic52/64 tracking-.52. Header left560, intro left640 width560; intro Geist18/28. Content ledger width1280: topic rail200 then two540 cells. Continuous mist #e9edf0 Do column band begins at740, radius16, spans header and four rows. Column heads top32 bottom8 horizontal40; Don't italic16/20 tracking1.28, Do italic13/20 tracking1.04. Row cells padding32 vertical/40 horizontal; icon32, icon/text gap20, text top2. Topic Geist50018/28; statements20/28 (Don't400 muted, Do500 ink); supporting15/22 muted, gap8. Full-width bottom hairline rgb(20 33 61 /16%). Four topics: Honest answers; Focus & priorities; Building systems; Decisions & growth. Use exact text from contexts, do not hardcode generated prose line breaks where normal text wrapping suffices.

Mobile: horizontal24, top64, bottom80, main gap40. Header stacks heading and intro with gap24. Heading34/40 tracking-.68, serif30/40 tracking-.3. Intro16/24. Each topic row has top hairline, vertical32 padding, topic-to-pair16 gap; topic18/28 medium. Don't block horizontal20 padding, icon28 and gap16; statements17/24, supporting15/22, gap4; text top2. Connector: 1px rule width, height24, vertical4 padding, left33.5. Do cell mist radius12, padding20, same icon/text sizing. No continuous column band on mobile. Each pair remains under its own topic. Non-interactive content; marks decorative and meanings must remain accessible (mobile may use screen-reader Don't/Do labels).

## Assets

No existing takeaways/mark/check/cross match found in public/assets filenames. Four source exports are identified in the two context files: desktop Don't ce8d8e5e-a650-4f3c-80ea-9f47655f412c.svg and Do1365b134-985b-44b7-bb25-ea3ce3b4947a.svg; mobile Don't cca265e0-1e52-4353-b769-a72fe2fd5349.svg and Do d9d56ba7-6f73-417c-8b93-2b5f0961e713.svg. These are authoritative exact sources, not acquired during research. Implementer must use asset-handling plus figma-asset-export procedure to retrieve the exact SVGs with the context's curl -L workflow into public/assets/ with takeaways-prefixed names. Inspect root dimensions, preserve size32 desktop/28 mobile without overriding SVG intrinsic root sizing. Do not assume exports identical, substitute icons, inline/redraw SVGs, or use temporary URLs at runtime. Retrieval failure follows one meaningful retry then STOP/escalate. Assets are identified and available via context URLs; acquisition/integration remains execution work.

## Verified source and changes required

- src/main.tsx currently wraps Perspective and About only in ReadingSections. Append focused Takeaways section sibling after that wrapper; preserve Particles boundary.
- src/components/ReadingSections.tsx owns mist field and bounded sticky viewport Particles; preserve.
- src/components/perspective/Manuscript.tsx: mobile OpeningSheet then ContentsSheet are relative; Contents has ml4/-mt6 and both widths calc(100%-16px), creating the unwanted narrow overlap. At40rem both become absolute overlapped composition with fixed heights. Human requires a column with no overlap whenever narrow/wrapped. Use natural-flow full-width sheets and positive gap below a breakpoint where the existing composition is genuinely legible; keep desktop composition. Existing40rem breakpoint is not authoritative design for these sheets. Preserve underline/glow/content and plain canvas sheets (no Aurora).
- Perspective.tsx current section py80 mobile,96 tablet; desktop top128/bottom72. About.tsx py80, desktop bottom90. They own spacing individually. Avoid doubled arbitrary gaps; see interpretation below.
- about/ScrollLinkedText.tsx independently targets each text block with offsets ['start end','end end']; motion finishes as block bottom reaches viewport bottom. x uses smoothstep, travel±96. AboutCharacter is left direction; AboutBiography right. Their desktop top positions differ by227px at1440. Reuse Motion/useScroll/useTransform and live useMotionEnvironment; no pinning, fade, time-based delay or one-shot animation.
- src/styles.css contains installed Geist400/500/600/700 and Libre Baskerville400/400italic/700italic; all required Takeaways fonts and canvas/mist/ink/muted/rule tokens exist. React19/TS/Tailwind4/Motion installed. No dependency needed.

## Explicit implementation interpretations (not Figma facts)

Only Takeaways has an authoritative mobile reference in this task. Adapt tablet using established40rem/64rem project breakpoints; retain mobile paired layout until desktop rail + two comparison cells remain comfortably readable. Preserve desktop1440 composition using max1280 content.

Spacing: reuse demonstrated64/80/128 vertical rhythm rather than arbitrary independent numbers. Target roughly128px settled content-to-content separation desktop and80px mobile/tablet between Perspective/About, accounting for each section's padding and actual composition bounds. New canvas section uses authoritative top128 desktop/top64 mobile and bottom128 desktop/bottom80 mobile. Do not add spacer sections; coordinate About bottom spacing with Takeaways top so transition is intentional, checking both backgrounds and visible contents. Exact shared-boundary allocation is execution tuning, not a measured cross-frame Figma gap.

Motion: parent proposes per-direction offsets left ['start 0.78','start 0.32'], right ['start 0.50','start 0.18'] as an initial viewport-relative window. These later independently anchored windows separate entries on desktop because right text starts lower. Keep bounded±96 travel or responsive smaller distance if required to avoid clipping, no opacity. On mobile each block should start only when meaningfully onscreen and settle comfortably while readable. Validate actual onset/separation at tablet too; adjust numbers within this behavior rather than claim exact values are Figma timing. New section supplies trailing scroll room. Reduced-motion initial/live changes leave both texts at x0 immediately.

## Acceptance / verification

Takeaways matches both exact references: header, all four topics and exact copy, decorative marks, continuous desktop Do band, stacked mobile connected pairs, type/colors/rules/padding. Natural document order after About, outside shared particles. No horizontal page overflow or clipped text at390,768,1440 and intermediate width where manuscript composition switches. Perspective sheets form a non-overlapping readable column whenever narrow; existing full desktop overlap remains intentional. Check both neighboring section transitions and consistent visible rhythm. Observe About both directions at multiple scroll positions: later visible left entry, distinct later right entry, settled readability, natural scrolling; initial/live reduced motion x0. Verify exact local SVGs non-empty, slots/callsites and rendered geometry at both layouts. Run npm run typecheck and npm run build on final state; independent visual-qa must inspect actual rendered sections and scroll behavior. Source inspection cannot replace runtime evidence.

## Execution pointer

Implement only this contract using both local contexts/screenshots and established section components. Required Implementer Skills: figma:figma-design-to-code, asset-handling, figma-asset-export for required exact SVG retrieval. Verifier: visual-qa. Historical perspective/About asset geometry remains in instructions/aurora-cards/design.md and instructions/next-text-section/design.md; removal/Particles contract supersedes Aurora instructions. No further Figma design inspection is needed. Report changed files, checks and actual browser evidence; escalate only material asset/access failure or unresolved contradiction.
