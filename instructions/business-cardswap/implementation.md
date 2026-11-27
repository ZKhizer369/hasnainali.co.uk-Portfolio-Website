# CardSwap execution reference

Readiness: READY for CardSwap integration; parent owns business copy, URLs and local interim image choices.

## Verified source
- Official source: https://github.com/DavidHDev/react-bits/blob/main/src/ts-tailwind/Components/CardSwap/CardSwap.tsx
- Registry: https://github.com/DavidHDev/react-bits/blob/main/public/r/CardSwap-TS-TW.json
- Latest source-changing commit queried: f586a29d6b90a9bf8027b76e978a82230160b8c6 (2026-10-10).
- Exact full source snapshot: instructions/business-cardswap/CardSwap.upstream.tsx.txt.
- License snapshot: instructions/business-cardswap/LICENSE.upstream.md. Retain upstream copyright/permission/license notice with derived component.
- Registry has no component semver. Declared dependencies: @hugeicons/react@^1.1.10 and @hugeicons/core-free-icons@^4.3.3. Both serve default demo icons only. No GSAP or Motion dependency.
- Repository package.json currently has React 19, Tailwind 4 and Motion 14; no Hugeicons.

## Execution pointer
Use upstream CardSwap engine, exported Card and custom children for the three local image cards per business. Remove unused sample items and icon imports when adapting for mandatory custom children; this avoids adding icon libraries solely for demo content. Do not replace requested CardSwap motion with an approximation. Parent-approved row layout, content, URLs and existing images remain authoritative.

Props include visibleCards (use 3), width/height, delay, autoplay, pauseOnHover, draggable, speed, bounce, parallax, hoverSpread, intro, theme. Default delay 4000ms. Root calculates stack bounds and scales into available width/height via ResizeObserver. Give stack a bounded container with adequate aspect ratio; preserve full stack on mobile.

## Relevant behavior and caveats
- SSR: isomorphic layout effect; window/document reads are effect-only. Initial slot markup has no per-card transform, so pre-hydration cards overlap; add deterministic initial slot positions if server-rendered output must already show stack. Do not branch initial rendered markup on matchMedia.
- Cleanup removes all listeners/observers, timer, queue and RAF.
- Offscreen/hidden-document detection pauses autoplay scheduling. A currently active animation settles; initial intro may run once offscreen.
- Reduced motion currently suppresses intro, hover spread/parallax and bounce but DOES NOT disable autoplay/swap travel. Integration must explicitly disable autoplay/intro/parallax/hoverSpread for reduced motion and render static stack if task expects no nonessential movement. Preference is sampled once at effect start; react to preference changes if existing project hook supports it.
- Touch: pointer events; touch-pan-y on cards preserves vertical scrolling. Parallax ignores touch. Front card supports fling; 5px drag threshold; pointercancel settles. Back-card click moves that card forward. Keyboard arrows cycle when focused root. Test vertical scrolling over stack on mobile.
- Root has region/carousel semantics and keyboard focus; label is generic Card stack. Adapt label to business name if needed.
- Keep row link and stack separate siblings (stretched anchor beneath stack can cover nonstack row); do not nest carousel in anchor. Valid URL rows expose cursor/focus/navigation only outside stack. Placeholder '#' gets no anchor or navigation cursor. Custom pointer is fine-pointer/hover only and must disappear when entering stack.

## Targeted verification
Typecheck/build; no new dependency needed for custom-image variant. Visually check affected rows at mobile/tablet/desktop: 8 alternating desktop rows, text above stack on mobile, 3 cards each, no overflow/cropping. Check cycle/hover pause/keyboard/touch; row valid-link navigation versus stack interactions; '#' inert; cursor hides outside valid row/over stack; reduced motion static; no hydration warnings if prerendered.

## Limits
Official live registry endpoint was inaccessible through web tool, and shell network DNS is unavailable. GitHub connector retrieved source and committed registry successfully. No application files changed, dependencies installed or runtime checks performed.

