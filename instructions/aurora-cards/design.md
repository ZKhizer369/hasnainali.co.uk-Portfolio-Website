# Aurora manuscript panels — READY

Task: implement exact Figma node 328:781. Human clarified that the two overlapping white manuscript panels ARE the intended cards. Add React Bits Aurora behind the dark text in each light panel with distinct palettes/timing, preserving readability and reference geometry. This clarification resolves the earlier terminology mismatch.

## Verified design evidence

Reference: https://www.figma.com/design/0jfmkfc0psUttTSu13ixSy/Portfolio-website?node-id=328-781

Exact node 328:781 was inspected twice. Both high-fidelity responses identify `Section 05 — Writing & Perspective`. Screenshot: `instructions/aurora-cards/reference.png` (187358 bytes). Exact generated source with all copy, node IDs, dimensions, offsets, typography and asset placement is saved in `instructions/aurora-cards/figma-context.txt`; consume this rather than requerying Figma. The two manuscript sheets are the human-approved Aurora cards. No unrelated siblings were inspected.

Observed styling: mist #e9edf0 field, canvas #f7f7f4 manuscript sheets, ink #14213d, muted #4a5160; 80px horizontal and 128px vertical section padding. Left column 480px, right manuscript composition 720px. Heading Geist regular 56/64 and Libre Baskerville italic 52/64; body Geist 18/28. Manuscript sheets are 440px wide, back 520px high, front 560px high, with 4px corners. Two exact SVG assets (mint glow and pencil underline) are approved manuscript assets and have been acquired unchanged.

## Verified Aurora source

Official component: https://reactbits.dev/c/backgrounds/aurora
Official registry: https://reactbits.dev/r/Aurora-TS-TW.json
Registry inspected on 2026-10-23. `name: Aurora-TS-TW`; file `Aurora/Aurora.tsx`; both dependencies and registryDependencies are empty. Native WebGL2 source, no OGL dependency. The registry supports the human-supplied height/glow props. Download succeeded after changing to approved unsandboxed networking: exact snapshot `instructions/aurora-cards/aurora-registry.json`; extracted source `instructions/aurora-cards/Aurora.official.tsx`. Use local source, no CLI installation needed.

Defaults include colorStops ['#5227FF','#7cff67','#5227FF'], amplitude 1, blend 0.5, speed 1, height .45, scale 1, glow .6, brightness 1, layers 1, direction 'top', mouseInteraction true, intro true, opacity 1, lightMode false, paused false. Also accepts time, dpr, className, style. Up to five stops and three layers. `time` is an externally supplied static time value, multiplied by speed*.1; do not use a constant time prop expecting it to be an animation offset.

Lifecycle: mount-only setup with current settings held in a ref; prop effect wakes rendering. ResizeObserver and IntersectionObserver; pauses scheduling when offscreen or document hidden. Reduced-motion preference is sampled only at mount; even reduced mode schedules frames unless paused. Integrate the existing live `useMotionEnvironment` reduced-motion value via paused. Cleanup cancels RAF, disconnects observers, removes pointer/visibility listeners and deletes GPU program/buffer/VAO, then forces `WEBGL_lose_context.loseContext()`. Remove only forced context loss: root reports it breaks reused canvases under Strict Mode. Preserve normal resource disposal and verify Strict Mode mount/cleanup/reinitialization. Provide a non-WebGL fallback and keep text independently readable.

## Existing implementation and constraints

`src/main.tsx`: StrictMode, Hero/HeroFooterBand/Ventures/Journey. `src/styles.css`: Tailwind v4 theme tokens above; Geist and italic Libre Baskerville fonts installed. Dependencies: React/ReactDOM 19, motion; TS/Vite. No WebGL library needed by current Aurora.

`src/components/journey/Journey.tsx`: normal-motion branch places `journey-continuation h-screen` after PinnedJourney; reduced-motion branch renders its static section with no continuation. Replace placeholder with the new sibling section outside Journey, preserve pinned timeline and ensure section also exists in reduced motion.

Reuse `src/components/ventures/useMotionEnvironment.ts` for live reduced motion/document visibility. Follow established composition and Tailwind tokens; no unrelated changes, no Git/delivery. All requested links are # per root assignment.

## Next stage

Human resolved the design identity: build this manuscript section. Root-approved interpretation: front panel soft lavender/mint, back panel sky/peach; speeds .65 and .9. Choose restrained saturation, lightMode and low opacity/brightness so dark text remains readable. Exact hex/opacity values are implementation tuning within this approved interpretation, not Figma facts. `intro` is boolean with fixed 2.4s reveal; no built-in delay prop. Distinct speed suffices; avoid invented time-offset behavior.

Required exact assets, downloaded unchanged into the package: `manuscript-mint-glow.svg` from node 328:796, and `manuscript-pencil-underline.svg` from 328:827. Implementer copies them into established public/assets with these names and uses local paths. The glow occupies a 560x560 layer offset x100/y40 inside the 720px composition, with image expansion -28.57% (root SVG dimensions must be preserved). Pencil underline slot 208x1.4 at left65/top120 within the opening-line group, image expansion -71.43% vertical / -.48% horizontal. Preserve original SVG root dimensions; don't redraw either asset. Font regular Libre Baskerville 400 is needed for manuscript prose; existing styles import only italic weights, so add regular installed font import.

Desktop composition: section 1440x868 inferred from screenshot/code, manuscript left640/top128, width720/height668; front left0/top64, back left280/top0. Left intro left80, width480, vertically centered at height467. Use native responsive flow at narrow widths; a single desktop reference supplies no verified mobile design. Preserve text and sheet overlap legibly, prevent horizontal overflow, use established 40rem/64rem breakpoints. All exact copy remains authoritative in figma-context.txt.

Implement scoped section/components from saved high-fidelity context and screenshot, preserve exact assets, run typecheck/build and targeted independent responsive visual verification at mobile/tablet/desktop. Verify per-card Aurora, dark text readability throughout animation, live reduced motion, offscreen/hidden pause, WebGL fallback, cleanup and Strict Mode. Required next-stage Skills: figma:figma-design-to-code, asset-handling; visual-qa for final reference comparison. Existing design evidence is sufficient: no further Figma inspection/export required.

Execution pointer: consume this file, figma-context.txt, reference.png, Aurora.official.tsx and the two exact SVGs. Implement only the approved manuscript section and Aurora integration, preserve existing sections/timeline, satisfy distinct palettes/timing and readable dark text on light panels. The human clarification supersedes the earlier blocked state.

