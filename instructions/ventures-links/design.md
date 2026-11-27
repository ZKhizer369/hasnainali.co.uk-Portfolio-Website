# Ventures links task contract

## Authority
Current human direction supersedes the reference's accordion: completely remove dropdowns, expanded panels, selection state, entry-triggered opening, scroll/image motion, and plus/cross indicators. Each complete company row becomes a website anchor with a right arrow. Preserve the current heading, no eyebrow; existing section top padding is 40/48/56px. Unknown company URLs remain `#`; do not invent destinations. Add one editable `url` per company in `src/components/ventures/ventureData.ts`, explain this exact location in delivery. External HTTP(S) URLs may open a new tab with `rel="noopener noreferrer"`; `#` stays same-tab. Preserve native anchor semantics, visible keyboard focus, no nested interactive controls.

## Verified design
Authoritative target: https://www.figma.com/design/0jfmkfc0psUttTSu13ixSy/Portfolio-website?node-id=216-169 . Initial high-fidelity context and screenshot inspected; response was not sparse. See `figma-context.txt` and `reference.png`. Screenshot is reference only.

Eight rows, in order (name / subtitle):
1. AURTX Automation / Residential and commercial automation
2. AURTX Digital Assistant / SaaS and WhatsApp intelligence
3. AURTX ERP / Cloud ERP for business operations
4. Katron / Automotive Intelligence (human override of category placeholder)
5. Tusimo Ads / Digital marketing and brand growth
6. Trenvo / Brand development and creative production
7. HAUST Technologies / AI systems and software development
8. Hazelift / Industrial engineering and process automation

Desktop collapsed row: 104px tall, 40px horizontal padding, bottom rule rgba(20,33,61,.16), logo/name group 620px, subtitle fills, 44px circular indicator. Logo tile 40px square, 10px radius, 1px rule, 16px gap to name. Geist name 32/40px, local tracking -.32px; subtitle 15/24px muted #4a5160; ink #14213d, canvas #f7f7f4. Header-to-list gap64px, section side padding80px at1440, content1280px; bottom128px. Heading56/64px with Libre Baskerville italic phrase. Use existing tokens/styles.

No arrow asset is present in this reference: replacing plus/cross is explicit human direction. Reuse verified local `public/assets/arrow-end.svg` (24x16 navy right arrow) at native dimensions within44px circle; this is implementation interpretation, not a Figma arrow match. No mobile frame supplied: adapt using established40rem/75rem breakpoints, stacked subtitle, fluid row height, logo32px mobile per Figma component documentation. Avoid clipping long company names and retain full-row target.

## Existing implementation / constraints
Current `Ventures.tsx`, `VentureItem.tsx`, `ventureData.ts` contain only six companies and a stateful accordion. `VentureDetails.tsx`, `VentureImage.tsx`, `ventureMotion.ts` are referenced only by this accordion in inspected source; remove obsolete Ventures-exclusive implementation. KEEP `useMotionEnvironment.ts`: About, Journey, CTA, ReadingSections, Hero link use it. React19 / TypeScript / Vite8 / Tailwind4; use modular components, existing local fonts and tokens in `src/styles.css`, Tailwind only, no dependencies or unrelated changes. Do not restore superseded `instructions/ventures-section/implementation.md` behavior.

## Asset constraints
Katron exact human PNG preserved in `instructions/ventures-links/katron-original.png`; copy unchanged to production asset directory. 1254x1254, RGB24 opaque,1191052bytes, SHA256 E935732E8EAE6A1EB4F9B3C276F59E1E1B755AAC72F88E4C6F6EDF3F6961B81A. Gold shield/wordmark and burgundy background visually inspected. No crop, recolor, conversion or redraw: preserve complete square with object-contain and aspect ratio. Source: C:/Users/ZKAURT~1/AppData/Local/Temp/codex-clipboard-194d6ff6-f815-4027-bba3-a59c28d94cca.png .

Other seven exact logo sources and crop geometry are in saved context. No matching copies in inspected public/assets. Acquire only those seven required logo assets using context curl -L download directions, preserving design crop/slot; white HAUST/Tusimo/Trenvo artwork uses navy tile, other logos canvas tile. ERP SVG native root size must be checked before styling; do not override root dimensions. No need to acquire old panel image or plus/close icons. No temporary Figma URLs in production.

## Acceptance / verification
Build with `npm run build` (includes TypeScript). Independently render Ventures at1440/768/390px, inspect all8 rows, exact content/order/logos and Katron intact. Repeated clicks/scroll into view must never reveal panels, change row height or toggle icons. Keyboard Tab+Enter operates links with visible focus; no aria-expanded/controls, hidden regions or Space-toggle handlers. Verify no horizontal overflow and logo geometry at each width. Test one external URL fixture transiently without shipping fixture; assert correct href, new-tab rel only for HTTP(S). Confirm all8 `url:'#'` placeholders remain editable centrally until human supplies websites. Verify Katron production hash equals original. Inspect shared hook consumers remain intact. Required next-stage skills: asset-handling, figma-asset-export (seven specific sources), figma-design-to-code; verifier visual-qa. No Git delivery/deployment.
