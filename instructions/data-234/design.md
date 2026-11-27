# Journey data update — node 234:441

## Authority and scope
Figma: https://www.figma.com/design/0jfmkfc0psUttTSu13ixSy/Portfolio-website?node-id=234-441
Exact section: Section 04 — The journey so far. High-fidelity, non-sparse context and screenshot observed. Raw evidence: figma-context.txt; reference.png (1440×1696).
DATA ONLY. Preserve current layout, pinned timeline, motion, shader, responsiveness and human overrides. Do not translate Figma layout/shader code. No assets/dependencies/Git/deploy changes.

## Verified source and current match
src/components/journey/chapters.ts currently contains FOUR chapters. Interface already supports optional note, fact, detail, rows. src/components/journey/JourneyChapter.tsx renders note before title; rows already support empty year. Journey.tsx computes pinning/travel from chapters.length and maps chapters for desktop/mobile. Do not hardcode count or alter motion.

## Exact authoritative copy, in order
Join explicit wrapping lines with spaces for responsive prose. For fact/row identity separations, Figma has actual separate lines: preserve distinction using existing data conventions; do not add a middle dot without deciding whether existing convention governs. Existing middle dots for degree/institution and Change Management Engineer/employer are source conventions, not verbatim Figma separators.

1. Date: `2016-2020`
Title: `Learning how systems work`
Fact: `BS Mechanical Engineering · NUST, Pakistan`
Detail: `Four years of systems design, thermodynamics, manufacturing and automation — the foundation, in his words, that everything else is built on.`

2. Date: `2021-2022`
Title: `A more precise way of thinking`
Fact lines: `MS Automotive Engineering` / `University of Hertfordshire, UK`
Detail: `Postgraduate study in automotive systems, powertrains and vehicle dynamics. The degree opened the door to UK industry.`

3. Date: `2022-2023`
Title: `Factory-floor discipline`
Rows:
- `2022` | `Planning Engineer · Stellantis, Ellesmere Port`
- `2022–2023` | `Change Management Engineer` / `Jaguar Land Rover, Halewood`
- empty year | `Lean Six Sigma Green Belt`
Detail: `Production planning at one of the UK’s largest car plants, then managing engineering change at Halewood. On a factory floor you cannot defer a decision: a part fits the tolerance or it does not.`

Alongside group follows chapter 3 in reading order, before chapter 4:
Label: `Alongside, 2022–2023`
- `2022` | `Teaching, primary to A-level, UK — saw how a student’s direction shapes decisions long before ability does`
- `2022` | `Founded Tusimo Ads — his first venture`
- `2023` | `Co-founded Hazelift Ltd, Liverpool — a UK engineering consultancy`

4. Date: `2025 onwards`
Title: `Coming back to build`
Rows:
- `2025` | `Founded AURTX Automation, AURTX Digital Assistant and Trenvo`
- `2026` | `Founded HAUST Technologies`
Detail: `He came back to Islamabad to build rather than stay and climb. In his words, engineering built the discipline, UK industry sharpened the execution, and entrepreneurship turned both into businesses.`

Header title: `The journey so far.`
Header subtitle in Figma: `From engineering to entrepreneurship.` (absent current JourneyHeader; addition needs root contract decision because preservation may exclude header layout changes).
Header quote: `“Every stage added a system, a skill, and a standard.”`

## Required root decision
Figma has four main chapters plus an Alongside group; current repository has four chapters, despite upstream expectation of five. Existing card cannot express a side lane without structure changes. Root must establish how to represent Alongside in the preserved timeline (for example previously approved separate fifth card using existing note/rows fields); research does not authorize a new layout or invent a card title/date. Preserve exact three Alongside entries and order once mapping is approved.

## Acceptance and checks
All in-scope words, dates, punctuation, milestone order and three Alongside entries match the authoritative evidence. No lost copy or invented dates; Lean year stays blank. Keep current timeline implementation and responsive/motion behavior. Verify full long entries at widths 390, 768, 1440, including every card and transition, no clipping/overflow. Run npm run build or typecheck as appropriate; independently inspect final data diff. Static reference is for content evidence only: do not require layout matching.

## Execution pointer
Update only approved Journey copy/data after root resolves the structural mapping above. Read this file and figma-context.txt; reuse src/components/journey/chapters.ts and its current renderer. No additional implementer Skill is necessary once exact data mapping is established; visual-qa is relevant only for bounded rendered preservation checks.

## Approved execution contract (2026-10-24)
Human chose a separate slide for the three Alongside milestones. Keep the current scrolling presentation; insert it between Factory-floor discipline and Coming back to build, yielding five slides. Use the authoritative label as date `2022–2023` and title `Alongside`; no invented title or dates. Add the missing header subtitle with modest existing typography/spacing. Retain existing middle-dot data conventions. Only chapters.ts and Journey.tsx header need changes; timeline algorithm and shader remain unchanged. Verify 390x844, 768x1024, 1440x900 and short 375x667, plus reduced-motion readable list.
