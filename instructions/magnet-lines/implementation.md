# Task contract: MagnetLines hero

## Objective and scope
Replace LineWaves with the official React Bits MagnetLines TypeScript/Tailwind component. Lower the background's visual intensity so hero text remains legible. Make the outer hero exactly `100vh`, including short desktop and mobile layouts. Preserve existing content, portrait, fonts, palette, navigation behavior, action links, and `href="#"` destinations; do not add sections or construction content.

## Verified inputs
- Official source: `https://reactbits.dev/r/MagnetLines-TS-TW.json`, saved verbatim as JSON in `instructions/magnet-lines/registry.json`; extract `files[0].content` to the new component. Registry dependencies and dependencies are empty; React hooks are its only imports.
- Requested settings: `lineColor="#efefef"`, `spacing={30}`, `lineWidth={2}`, `lineHeight={18}`, `mode="orbit"`, `shape="line"`, `radius={200}`, `fade={0.65}`.
- Parent design reference: `.task/figma-hero-context.md`, `.task/figma-hero-reference.png`; Figma file `0jfmkfc0psUttTSu13ixSy`, node `172:112`, original 1440×900 composition. Existing local assets already used by the hero are reusable.
- Canvas `#f7f7f4`, mist `#e9edf0`, sage `#cadedc`, ink `#14213d` are established tokens in `src/styles.css`.

## Integration constraints
Keep the decorative wrapper `aria-hidden` and `pointer-events-none`; native passive window pointermove/pointerdown listeners still operate. Do not overlay an input-catching element or manually duplicate pointer tracking. The component fills its parent when `containerSize` is omitted; supply a definite full-size parent.

There is no opacity prop: apply opacity to the MagnetLines layer only. `fade` controls resting-versus-activated alpha, not overall opacity; `rgba` line colors lose their alpha in the parser. A wrapper opacity near 0.35 is a conservative starting point for the requested pale color, subject to rendered review. `#efefef` against the pale canvas is already extremely subtle, so verify the field remains visible; do not silently replace the explicitly supplied color. If parent-approved palette adaptation is desired, sage with moderate opacity is softer than full ink.

The official renderer requires WebGL2 and leaves a transparent empty layer if unavailable. It handles resize/intersection/page visibility/context restoration and cleans observers, listeners, animation frames, buffers and program. Native reduced motion disables intro, idle drift, click pulses, spring inertia and ripple lag; direct pointer response remains. It reads the media query once on mount. Do not claim full static reduced-motion behavior without an explicit wrapper policy.

## Responsive layout guidance
Current `Hero.tsx` uses `min-h-screen` plus desktop `min-h-[max(900px,100vh)]`, desktop actions `top:664px`, portrait scrim `top:635px`, portrait `top:80px` with width-derived height. These coupled constants exceed a 700px desktop. Below 1200px the headline, 412–580px portrait, actions and credentials stack in normal flow, exceeding 844px mobile and potentially 1024px tablet. Changing only the main height would clip content.

Use a definite outer `height:100vh` and an inner `height:100%` layout. Adapt dependent offsets, portrait/tint/scrim positioning and section spacing together. Preserve the desktop composition at 1440×900; for shorter desktop allocate the bottom band from the available height and reserve its actual content height, shrinking portrait region and headline spacing before reducing text. Below 1200px a grid/flex layout with intrinsic header/headline/footer rows and a shrinkable `min-height:0` portrait row permits all existing text to remain visible. Keep portrait and tint dimensions synchronized; preserve aspect ratio and face rather than stretching. Compact mobile headline gaps, credential gaps and margins to budget space before shrinking typography. Existing actions wrap on 375px and credentials occupy three wrapped rows, so reserve their real height. Permit contained vertical scrolling only at exceptional heights when readable content cannot fit; outer hero must remain 100vh and no content may become inaccessible.

## Acceptance and verification
- No LineWaves renderer remains mounted; the new official MagnetLines field visibly responds to pointer movement/clicks without blocking text links or the menu.
- Hero bounding height equals viewport height (allow subpixel measurement tolerance); no document horizontal overflow or hidden text/action/credential at 1440×900, 1440×700, 375×844 and 768×1024. Also inspect 375×667: fit where feasible; contained scrolling is permitted only when required to preserve readable, accessible full content at this unusually short size. Never hide credentials or copy.
- Existing portrait/content visible and readable, pale field quieter than text, desktop composition recognizable, mobile menu opens/closes and keyboard Escape/focus return work.
- Inspect normal and reduced-motion rendering; check WebGL/runtime errors and verify fallback does not affect content.
- Run `npm run build` (includes TypeScript) after implementation; independent visual review at the four stated sizes plus one pointer interaction observation. Reuse a working preview/browser session.

## Skills and remaining uncertainty
Implementer: no specialized implementation skill required. Verifier: `visual-qa` for bounded comparison with the existing reference and explicit responsive requirements. No further Figma research or asset export needed. Source-only research cannot establish final opacity or layout fit; rendered verification must settle those.
