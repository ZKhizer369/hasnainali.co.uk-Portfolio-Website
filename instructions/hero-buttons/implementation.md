# Hero buttons contract

Scope: change only the two hero actions, including placement and styling, from Figma file 0jfmkfc0psUttTSu13ixSy, frame 164:1572. Both links href="#". Small screens: each link 100% of its available content width. Preserve all other accepted hero, portrait, splash, and Ventures behavior. No header/background/portrait changes.

## Verified design

Reference frame is 1440 x 875. Primary instance 164:1602: x43 y395, 205 x64. Secondary instance 273:1204: x1104 y469, 205 x64. They are independently positioned inside the hero, primary left, secondary right, rather than adjacent below it. At reference size, primary left 2.986111% and top 45.142857%; secondary right 9.097222% and top 53.6%. Fractions are a responsive implementation interpretation, not verified Figma constraints. Use native responsive positioning while preserving these reference placements and keeping actions visible without moving other hero content.

Both: border radius16px, no visible border/shadow, Geist Medium500 20px/24px. Primary copy "Get in Touch", white text at x15, vertically centered. Primary linear-gradient(90deg, rgb(17,26,53) 0%, rgb(26,39,80) 24.038%, rgb(10,15,31) 55.288%, rgb(31,47,96) 75%, rgb(43,64,133) 100%). Secondary copy "Read my story", #14213d text at x12, vertically centered, white fill. No underline in actual instances/screenshots. General component documentation is older than the actual instance overrides (it describes 56/44px and old primary copy); use actual instances.

Important: isolated button responses have inconsistent variable FALLBACK text colors (#14213d for primary and #f7f7f4 for secondary); parent response and all screenshots clearly establish white primary / navy secondary text. Use those colors.

Each contains a distinct exact SVG arrow tile 44.33 x47.33. Primary tile x148; secondary x152; center y31.67 (top8.005). Primary tile white with navy arrow; secondary tile navy with white arrow. Anchor tiles to the right with 12.67px primary / 8.67px secondary insets when links grow to full width. This anchoring is an implementation interpretation for the human-required mobile override.

## Assets

Existing public/assets/arrow-up-right.svg is18x18; arrow-end.svg is24x16. They are different from the tile assets; do not substitute or redraw. Exact SVG sources are returned in figma-response.md: ae34f125-e0aa-4b92-89c5-29f45e7b8e69.svg (primary) and 01b8073f-66d9-4d13-aa97-c77ae60c3eae.svg (secondary). Download with curl -L as instructed by the tool into public/assets/hero-button-primary-arrow.svg and public/assets/hero-button-story-arrow.svg; inspect root dimensions and nonempty files. These assets have been identified but NOT downloaded by Research. Preserve SVG root dimensions; do not use temporary URLs at runtime.

## Existing implementation / constraints

Reuse src/components/HeroActions.tsx. Currently rendered in HeroFooterBand.tsx alongside HeroCredentials. Relocate actions into Hero.tsx, remove only the duplicate actions from HeroFooterBand, preserve credentials. Hero is100vh, relative/isolated and overflow-hidden. Headline z20, portrait z10. Ensure links remain clickable above portrait without altering portrait/heading. Existing responsive breakpoints40rem and75rem; small screen full-width requirement can use below40rem. Mobile placement beyond full width has no separate authoritative Figma frame; stack the actions within hero content padding (24px small /40px tablet), avoiding overlaps and clipping; preserve100vh. This layout adaptation is interpretation and requires rendered verification.

Stack: ReactTS, Tailwind4, existing Geist400/500/600 imports and palette in src/styles.css. Use existing components/tokens and focus-visible treatment. No new dependencies. Existing theme already supplies ink#14213d. Change only button-related code and the placement callsites required for this scope.

## Acceptance / checks

At1440x875: compare both buttons against exact frame positions,205x64 geometry, text, gradient/white fill, corner radius and exact tiles. Also inspect representative mobile/tablet/desktop widths (e.g.390,768,1440) with realistic heights; below40rem both buttons100% available width, stacked, no clipping/overlap, accessible focus and href="#". Preserve all other accepted hero behavior. Run npm run build once after edits. Independent visual verification is required; screenshots do not serve as implementation assets.

Required implementer skills: figma-design-to-code, asset-handling, figma-asset-export. figma-use only if additional exact Figma inspection becomes necessary. Verifier: visual-qa.

Exact raw code/context response is figma-response.md; no application source, dependency, Git, or vault changes were made during Research.
