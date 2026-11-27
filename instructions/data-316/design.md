# Task specification: data-only Takeaways update

READY. Authoritative target: https://www.figma.com/design/0jfmkfc0psUttTSu13ixSy/Portfolio-website?node-id=316-593 . Exact node 316:593 is Section 06 — Business Takeaways. High-fidelity context and screenshot were returned together; evidence is in `figma-context.txt` and `reference.png` alongside this file.

## Approved change

Edit only `src/components/takeaways/takeawayContent.ts` application data. Current order: Honest answers, Focus & priorities, Building systems, Decisions & growth (four rows). New verified order: Building systems, Focus & priorities, Honest answers, Decisions & growth, Customer understanding (five rows). Move existing complete objects without changing any of their existing text; all four existing rows' fields match Figma after joining design-only wrapped lines with spaces. Header copy in `src/components/takeaways/TakeawaysSection.tsx` also already matches and must remain unchanged.

Append this fifth row after Decisions & growth:

- topic: `Customer understanding`
- avoid.statement: `Build what you assume customers want.`
- avoid.detail: `A great idea means little if it doesn’t solve a real problem. Assumptions aren’t evidence of demand.`
- pursue.statement: `Understand the customer before building the solution.`
- pursue.detail: `Listen to real problems, validate demand, and create something people genuinely need and value.`

Figma row nodes in visual order: 316:641, 316:625, 316:609, 316:657, 406:1043. Source labels Row 03/02/01 describe old numbering; use actual verified visual order above.

## Constraints and reuse

Reuse the existing typed Takeaway[] array and the unchanged `src/components/takeaways/TakeawayLedger.tsx` mapping. Preserve all current layout, typography, responsive behavior, marks, interactions, and human overrides. No component, styling, dependency, link, asset, or other-section edits. Existing assets already supply the unchanged Don't/Do marks; no new asset is required. Keep URL placeholders untouched. No Git delivery or deployment.

## Acceptance and verification

Five rows appear in the exact new order with the exact field text above; the four pre-existing row texts and section heading/intro remain unchanged. Source diff must contain only data reorder plus fifth data object. Run `npm run build`. Independently inspect affected section at representative mobile, tablet, desktop widths using existing breakpoints (40rem and 80rem); confirm complete new text, correct order, and no overflow/clipping while retaining current component styling. No new automated test is needed for this data-only update.

## Execution pointer

Implement the data changes above using this specification and saved Figma evidence. No additional Implementer Skill is necessary: design research is complete and requires no Figma reopening. Visual verification should use the available visual-qa Skill. No material uncertainty or blocker remains.
