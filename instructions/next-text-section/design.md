# Next section: About me

Readiness: READY for implementation planning. Scope: append the exact Figma section after Perspective; implement human-requested scroll-linked opposing horizontal text reveal. No unrelated changes or Git delivery.

## Authoritative evidence

- Figma: https://www.figma.com/design/0jfmkfc0psUttTSu13ixSy/Portfolio-website?node-id=333-837
- Node 333:837, “Section 05 — About me”, 1440×808. High-fidelity response (not sparse): `instructions/next-text-section/figma-context.txt`.
- Visual target: `instructions/next-text-section/reference.png`. Reference only, never use as a production asset.
- Session: e1e81da6-4b30-4bd1-b72d-bcc63d75c9af.

## VERIFIED desktop design

- Background #e9edf0 (existing mist), text ink #14213d, secondary #4a5160. Main frame nominal padding 80px; horizontal gap 40px.
- Left/portrait group at x80,y80 is 840×638. Left column 320px, gap10px, portrait x410,y80 is 510×638 with radius24 and object-cover. Group right edge920.
- Left statement x80,y117, width318, height192; Geist semibold600, size40, line48, tracking−0.8, secondary color. Four lines exactly: “Frameworks over” / “guesswork.” / “Transparency” / “over optics.” Generated code sets last two lines weight576; use installed600 as closest static weight, do not invent a font dependency.
- Social slots: Instagram x56,y670,48×48; LinkedIn x131,y670,48×48; Facebook x209,y668,48×48. All are exact exported SVGs. Screenshot shows their visual glyphs inset within these boxes. Accessible names and links required; parent-approved href="#" when destination unknown.
- Portrait glow source ellipse at x445,y187,440×520, blur200,40% opacity per layer name. Export already includes effect margins: SVG root840×920; place at x245,y−13 at native desktop scale behind portrait (equivalent to ellipse inset−200 each side). Do not blur twice or stretch root dimensions.
- Right outer column x960,y80,width440,height605. Actual text block starts x960,y344,width427. Heading h80 followed by24px gap; paragraphs starty448, gap16.
- Heading line1 “Both places shaped me.” Geist600,40px,line40,tracking−0.8,ink; line2 “Neither defines me.” Libre Baskerville SemiBold Italic600,36px,line40,tracking−0.36,ink. Existing font package imports include 400/700 italic only; 700 italic is the closest available static weight interpretation, rather than claiming exact600 exists.
- Paragraphs Geist400,18px,line28,secondary. First block427×112; second427×56. Exact copy:

  I grew up in Islamabad, trained as a mechanical engineer, and learned about automotive factories in the UK. Now, I'm back in Pakistan, building businesses and offering help.

  I build businesses the way engineers build systems, and I'll tell you plainly whether I can help.

- Important geometry: x80 +840 +40 +440 =1400. Actual desktop right margin40, despite nominal80 padding. Preserve the reference composition at1440 rather than forcing a1280px max-width that compresses this section.

## INTERPRETATION: responsive and motion

Only a desktop frame was supplied. Parent approves available700 italic for the unavailable600 italic, without font fetch or dependency. Parent approves responsive mobile flow stack including portrait. Adapt using existing40rem/64rem breakpoints; preserve reading order, exact copy, assets, and visual hierarchy. At narrower widths use natural flow and reflow columns without clipping heading/body or creating horizontal page scroll. Avoid fixed height text boxes. Keep portrait aspect510/638 with radius24; source raster330×416 is authoritative and must not be substituted/upscaled by a generated asset.

Human motion requirement: left text travels left→right into its resting position, right text right→left, directly driven by scroll progress and reversible when scrolling back. Use installed Motion (`motion/react`) section-targeted useScroll/useTransform; bounded translations, native document flow, no pinning needed. Smooth progress across section entry, settle for readable viewing; no one-time in-view entrance or added fade. Keep the portrait/social assets stable unless necessary for layout. Do not let transform ranges cause document overflow. Reduced motion means both text blocks remain at their final readable positions, including when the preference changes live. Reuse `src/components/ventures/useMotionEnvironment.ts` for live preference; avoid installed Motion useReducedMotion's known initial-only behavior supplied upstream.

## Exact assets / local status

All below downloaded from the exact URLs in figma-context.txt into the task package. Production integration should copy them into `public/assets/` with meaningful about-prefixed names; do not reference temporary Figma URLs or inline/redraw SVGs.

| Package file | Source node | Format / verified bounds | Slot |
|---|---|---|---|
| assets/about-portrait.png |333:847|PNG330×416, opened and visually matched seated man/tan suit|portrait510×638 object-cover|
| assets/about-mint-glow.svg |333:838|SVG root840×920, valid root metadata|behind portrait|
| assets/linkedin.svg |333:843|SVG root48×48|LinkedIn|
| assets/facebook.svg |333:845|SVG root48×48|Facebook|
| assets/instagram.svg |333:856|SVG root48×48|Instagram|

Paths above are relative to `instructions/next-text-section/`. Assets all non-empty; SVG visuals still require rendered integration verification. Existing `public/assets/hasnain-ali-portrait.png` has a different SHA256 and is not this portrait. Existing mint glow cannot be assumed equal.

## Implementation pointers / constraints

- `src/main.tsx`: append component after `<Perspective />` inside main.
- New focused section component under `src/components/`; reuse `src/styles.css` tokens/imported fonts and Tailwind4. Only supplement shared styles if truly required. React19/TypeScript/Motion14.6 already installed; no dependencies needed.
- Relevant neighboring reference: `src/components/perspective/Perspective.tsx` uses semantic section aria-labelledby, natural grid, mist/ink/muted tokens, mobile24/tablet40/desktop80 gutters.
- Respect existing project constraints supplied by Parent in final Task Specification. Do not refactor preceding sections, shared motion hook, or unrelated assets.

## Acceptance / verification

- Desktop1440 settled view matches reference geometry, exact text/colors/fonts as qualified above, portrait crop, glow and social positions.
- New section follows Perspective; document remains readable at representative390,768,1440 widths, without clipped content/heading or horizontal page overflow.
- Observe multiple scroll positions in both directions: opposing text translation continuously follows progress; settled text is readable; existing sections still scroll naturally.
- Observe reduced-motion initial load and live toggle: no translated/hidden text. Check keyboard-focusable named social links and meaningful portrait alt.
- Run `npm run typecheck` and `npm run build` once for final state; verify actual browser render and asset loads/bounds. Asset root width/height must not be overridden by broad100% sizing.
- Targeted independent verifier uses visual-qa against reference plus scroll/reduced-motion behavior. Source inspection alone cannot establish runtime acceptance.

## Required downstream skills / prompt

Implementer: asset-handling; figma-design-to-code guidance already captured in context, load skill when working from this Figma contract; no new Figma read is needed. Verifier: visual-qa. Asset export is complete; no export skill required downstream unless retrieval must be redone.

Execution prompt: Implement About me after Perspective from `instructions/next-text-section/design.md`, high-fidelity `figma-context.txt`, `reference.png`, and exact assets under its assets folder. Use React/TypeScript/Tailwind and existing Motion with live reduced-motion environment. Preserve verified desktop composition and exact copy; apply explicitly labeled responsive/motion interpretations. Implement direct reversible left/right scroll-linked text travel, natural flow, bounded transforms. Run typecheck/build and report targeted browser evidence at390/768/1440 plus reduced-motion and scroll reversal. No unrelated source changes, dependencies, Git delivery, or deployment.
