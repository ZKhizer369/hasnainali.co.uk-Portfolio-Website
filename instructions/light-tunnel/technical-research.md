# Technical preparation: LightTunnel sequence

Readiness: technical architecture READY; final content/layout supplied separately. Center interpretation requires parent contract decision below. Recommendations are preparation, not changes to the approved scope.

## Verified source and integration

- Exact official registry saved unchanged as `instructions/light-tunnel/LightTunnel-TS-TW.json` from https://reactbits.dev/r/LightTunnel-TS-TW.json on 2026-10-23. SHA256 `E09D6A03FCE41989EC448238411FA16FF4C477CF16F19533DBF40E7F38D3D133` (21,131 bytes).
- One source file: `files[0].content`, registry path `LightTunnel/LightTunnel.tsx`; default export LightTunnel, named props/FlowDirection types. Registry dependencies and registryDependencies are empty. Native WebGL2; no Three/OGL installation needed.
- Required settings are supported: cableColor="#cfe6ff", pulseColor="#8fc8ff", cableCount={56}, pulseDensity={0.5}, flowDirection="inward", mouseInteraction, clickSurge. No `preset` prop; glacier is a documentation preset, not an API argument.
- Additional actual props: tunnelColor/tunnelOpacity, speed, pulseSpeed/Length/Blend/Width, thickness, rimWidth, waviness, sway, bend, size, centerX/Y, glow, fadeNear/Far, brightness, colorVariance, grain/grainIntensity, opacity, mouseStrength, intro, variation, lightMode, dpr, standard div attributes/style/className.
- Project already has React 19, motion ^14.6.0, Tailwind 4; `src/main.tsx` appends sections in main (Hero, HeroFooterBand, Ventures). `src/styles.css` has canvas #f7f7f4, ink #14213d, Geist and Libre Baskerville italic. No global overflow restriction in inspected styles/main.

## Source caveats

- Full-size relative wrapper and absolute canvas need an explicitly sized parent. Canvas transparent; no automatic background fill. WebGL2 failure silently yields empty canvas, so readable content/background must not depend on WebGL.
- ResizeObserver updates actual canvas resolution; DPR capped at 2. IntersectionObserver and document visibility stop frame work when hidden. Cleanup cancels RAF, removes listeners, disconnects observers, deletes GPU resources and forcibly loses context. StrictMode compatibility is UNVERIFIED: the same canvasRef canvas is reused, cleanup calls WEBGL_lose_context.loseContext(), and source has no contextlost/contextrestored handlers or restoreContext call. Parent reports this identical pattern caused the previously fixed Orb StrictMode failure. Recommend omitting forced context loss while preserving GPU resource/listener/observer/RAF cleanup, then verifying actual tunnel rendering under the existing StrictMode mount cycle.
- Reduced-motion preference is captured once at mount: disables drift/time progression, steering, click surge and intro; stops RAF after settled. It does not subscribe to subsequent preference changes. Installed Motion useReducedMotion ALSO captures initial state only: `node_modules/framer-motion/dist/es/utils/reduced-motion/use-reduced-motion.mjs` uses `const [shouldReduceMotion] = useState(prefersReducedMotion.current)` without a setter and contains a TODO about automatic updating. This contradicts generic documentation. Reuse the live matchMedia change-listener pattern verified in `src/components/ventures/useMotionEnvironment.ts`; use parent preference branch and remount or omit tunnel on change for reliable live preference changes.
- `speed={0}` alone DOES NOT freeze tunnel: drift still advances at speed+0.2. `lightMode` defaults false; true darkens supplied colors with inkOf, useful on light backgrounds but visually different from the pale glacier colors. Verify actual appearance before making this contract decision.
- centerX/Y default 0, expressed relative to minimum canvas side. Actual vanishing point also moves through bendAt(depth): default bend=.4 creates wobble and mouseStrength=.1 allows pointer steering. Parent selects strict geometric center: centerX=0, centerY=0, bend=0, mouseStrength=0; mouseInteraction remains true but has no visible steering. clickSurge still works. Pointer movement only changes steer in the inspected source; pointerdown triggers radial surge. Sway/waviness rotate/deform cables but do not introduce the bendAt translation when bend and steering are zero.
- Pointer listeners live on window; pointer-events:none on decorative layer does not disable source pointer tracking or click surge. Events are passive. Mark the decorative wrapper aria-hidden.

## Recommended scroll architecture

Use existing motion/react; long normal-flow wrapper, inner `position:sticky; top:0` viewport-height stage, target wrapper with `useScroll({target, offset:['start start','end end']})`. Keep clipping on stage, not an overflow-hidden/auto ancestor of sticky. Track wrapper layout, never its moving cards. Native document scroll preserves wheel/touch/keyboard and reverse navigation. No wheel interception, body locking or smooth-scroll dependency.

Let H be stage height, N item count, S per-item scroll distance and R terminal runway. Wrapper height = H + N*S + R. Progress maps entire sticky travel N*S+R, with animation completed at N*S (before sticky releases). Recommended starting tuning, not design facts: S=1.4*H, each item local progress [0,.28,.68,1] -> x [-D,0,0,D]; 28% entry, 40% dwell, 32% exit. Next item begins only after preceding item fully exits; R=.15*H leaves a clear completed-exit interval. Reverse mapping is automatic. Apply piecewise easing to entry/exit if needed; preserve exact zero center through dwell.

Use direct progress transforms for horizontal travel, not useSpring on the controlling progress: a spring lags behind fast native scroll and can leave final card visible as sticky releases. A fixed runway alone cannot mathematically guarantee a lagging spring catches up during a large jump. Direct clamped mapping guarantees endpoint travel at final progress.

For centered card width C and stage width W, guaranteed travel D=(W+C)/2+M, M>=16px. Recalculate via ResizeObserver, including text/font layout changes. Put static centering on a separate outer wrapper and motion x on inner card to avoid conflicting translate transforms. A simple 100% card translation is insufficient on wide screens. At x=D, card left=W+M; at -D, card right=-M. Include shadows/visual overflow in M. Do not animate background with card x; tunnel remains absolute inset-0 across stage.

## Accessibility and verification

- Recommended reduced-motion path: normal-flow readable list, no forced long pin or horizontal traversal; omit or freeze decorative tunnel. Do not leave offscreen absolute cards inaccessible as the only content path.
- Keep foreground text on its own solid or sufficiently opaque local backing/scrim, with readable ink color; preserve underlying centered tunnel outside that text protection. Verify contrast over bright pulses and surge, not only the quiet initial frame. No palette-changing lightMode decision is established by this technical recommendation.
- Hidden cards should be inert and aria-hidden with pointer events disabled; aria-hidden alone does not remove descendants from tab navigation. Do not hide a currently focused control without an explicit focus strategy. Static text cards simplify this requirement.
- Independently check mobile/tablet/desktop and resized/rotated viewport: all items enter left, truly center for dwell, fully exit right in order; stage top remains 0 until final complete exit, then scroll resumes; reverse, large PageDown/End jumps and touch work. Verify source settings, WebGL fallback readability, reduced motion at initial mount and live change, tab safety, centered background and text contrast.
- Required existing scripts: npm run typecheck and npm run build. Runtime geometry should measure each final card left >= stage right before stage top becomes negative; inspect all phases and fast-scroll release, not only screenshots.

## Official documentation used

- https://motion.dev/docs/react-use-scroll : target progress, offsets, layout-based measurement.
- https://motion.dev/docs/react-use-transform : direct piecewise value maps.
- https://motion.dev/docs/react-use-reduced-motion : generic API documentation claims live subscription, but the installed implementation contradicts that claim; use verified local matchMedia listener pattern instead.
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/position : sticky containment and overflow ancestors.
- https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert : focus/interaction exclusion.

No app source changed, dependency installed, Git action, or runtime test performed. Research stopped at execution readiness.
