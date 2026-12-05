# Plan: US-4 AC1 weight presets and pressed-state detection

Branch `feat/hw5-custom-skill-mcp`, from `b8fddef`. This plan is saved as `docs/plans/4-weight-presets.md` and committed before any test or code.

## Context

US-4 AC1: "Sliders and presets re-rank instantly, with no new API call." The ranking engine (`docs/plans/3-ranking.md`) already re-ranks from any `Weights` in the browser, but it left presets out of scope. This plan adds the pure logic the Results sidebar needs: the four preset definitions and the rule that decides which preset button shows as pressed (`aria-pressed`). The slider and button UI come later with the Results page.

## Requirement (restated)

The shopper can pick one of four named weight presets instead of dragging sliders. Picking a preset sets the Price/Quality/Popularity weights to its values, and the results re-rank locally through the existing pure `rankListings`. A preset button shows as pressed only when the current weights equal that preset exactly on all three factors; the default weights 30/45/25 match no preset, so no button is pressed at first.

## Explore findings

- `src/lib/ranking/score.ts` exports `Weights` (`Record<"price" | "quality" | "popularity", number>`) and `DEFAULT_WEIGHTS` (30/45/25). Reuse both; do not redefine the type.
- `src/lib/ranking/rank.ts` exports `rankListings(listings, { weights, budget })`, pure, so presets need no new ranking code.
- No preset code exists anywhere in `src/`.
- Sources agree:
  - PRD §Ranking: "presets Balanced 35/35/30, Lowest price 70/20/10, Best quality 15/65/20, Most popular 15/25/60".
  - DESIGN §4 sidebar: presets in the order Balanced, Lowest price, Best quality, Most popular.
  - DESIGN §6: "A preset button shows as pressed when the current weights equal it exactly."
  - Mockup `Results.dc.html` lines 312–321: same values; `pressed = keys.every(k => d.v[k] === w[k])`; picking copies the values (`Object.assign({}, d.v)`).
- Conventions: kebab-case file, named exports, tests next to the code, test names `US-4 AC1: …`, ranking stays pure.

## Acceptance criteria

| ID  | Requirement                                                                                                                                                                                         | Source                                      |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| P1  | `PRESETS` lists exactly four presets, in order, with labels and weights: Balanced 35/35/30, Lowest price 70/20/10, Best quality 15/65/20, Most popular 15/25/60                                     | PRD §Ranking; DESIGN §4, §6; mockup 312–317 |
| P2  | `pressedPreset(weights)` returns the id of the preset whose three weights equal `weights` exactly                                                                                                   | DESIGN §6; mockup 319                       |
| P3  | It returns `null` when no preset matches: the defaults 30/45/25, a preset with one weight moved by one slider step (5), and a proportional match (70/70/60 has Balanced's ratio but not its values) | DESIGN §6 ("exactly"); PRD default weights  |
| P4  | Presets cannot be changed by callers: `PRESETS`, each preset and each weights object are frozen, so a slider edit on picked weights never alters the definition                                     | Mockup 320 (copies on pick)                 |
| P5  | Ranking with a preset's weights re-ranks locally: on the same listings, Lowest price puts the cheapest listing first and Best quality puts the highest-rated first, via `rankListings` with no I/O  | US-4 AC1                                    |

Test names: `US-4 AC1 P1: …` … `US-4 AC1 P5: …`.

## Design

New file `src/lib/ranking/presets.ts` (imports only `./score` types):

- `type PresetId = "balanced" | "lowest-price" | "best-quality" | "most-popular"`
- `type Preset = { readonly id: PresetId; readonly label: string; readonly weights: Readonly<Weights> }`
- `PRESETS: readonly Preset[]` (deep-frozen)
- `pressedPreset(weights: Weights): PresetId | null`

New test file `src/lib/ranking/presets.test.ts`.

## Files

- Create: `src/lib/ranking/presets.ts`, `src/lib/ranking/presets.test.ts`, this plan.
- No other file changes.

## Out of scope

- Slider and preset button components, `aria-pressed` rendering, the Results page
- Saving weights as defaults (US-4 AC3), budget slider
- New dependencies (no fast-check)

## TDD sequence

0. `docs(plans): add plan for US-4 AC1 weight presets`
1. `test(ranking): weight presets and pressed-state detection [red]` — expected RED: `./presets` cannot be resolved
2. `feat(ranking): weight presets and pressed-state detection [green]`
3. `refactor(ranking): … [refactor]` only if a real improvement exists

## Verification

- RED: `npx vitest run src/lib/ranking/presets.test.ts` fails on the missing module; the rest of `npm test` stays green.
- GREEN: same file passes, then `npm test`.
- End: `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage` (`src/lib/ranking` ≥ 90 %).
- Isolation: `git diff --name-only b8fddef` lists only the three files above.
