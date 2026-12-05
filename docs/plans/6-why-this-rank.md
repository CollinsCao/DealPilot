# Plan: US-6 AC1 deterministic "Why this rank" explanation

Branch `feat/hw5-custom-skill-mcp`, from `92a82ac`. This plan is saved as `docs/plans/6-why-this-rank.md` and committed before any test or code.

## Context

US-6 AC1: "Each card names its top two factors and any trade-off." The PRD (AI features) says explanations fall back to "Template text from scores", and DESIGN §6 defines that template. The text must follow the weights, so it has to be recomputed in the browser whenever a slider moves (US-4 AC1, no API call). This plan adds the pure, deterministic template. AI rephrasing, the numeric post-check and the card UI come later.

## Requirement (restated)

Given a listing's three factor scores, its match type and the current weights, produce one "Why this rank" string. It names the two factors with the largest weighted contribution, adds "Trade-off: weaker on Z." when the weakest factor scores below 0.5, and adds "Matches the uploaded image." for exact matches. The same input always gives the same text, and the text never claims something the scores contradict (US-6 AC3).

## Explore findings

- `src/lib/ranking/score.ts` exports `FactorScores`, `Weights` and `DEFAULT_WEIGHTS`. Reuse them.
- `src/lib/ranking/rank.ts` exports `ScoredListing` (has `factors`, `matchType`). Its tests use `toStrictEqual` on whole results, so adding a field to `rankListings` output is left out of scope; the new function works on any `{ factors, matchType }`.
- `src/lib/sources/types.ts` exports `MatchType` (`"EXACT" | "SIMILAR"`).
- No explanation code exists in `src/`; `src/lib/ai/` does not exist yet.
- Sources:
  - DESIGN §6: "name the two factors with the largest weighted contribution ('Scores highest on X and Y under the current weights.'), add 'Trade-off: weaker on Z.' for the lowest factor score if it is below 0.5, and 'Matches the uploaded image.' for exact matches."
  - Mockup `Results.dc.html` 283–290: considers only factors with weight > 0; sorts by contribution `w·s`; one name if only one factor is active; "All weights are set to zero." when none is active; trade-off is the lowest score among active factors.
  - PRD US-6 AC3: "Explanations never contradict the listing data."
- Conventions: kebab-case file, named exports, tests next to the code, test names `US-6 AC1 E<n>: …`, ranking stays pure.

## Decisions where the sources leave a gap (need approval)

| ID  | Gap                                                                                                                                                     | Proposal                                                                                     | Why                                                                                                    |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| D1  | A factor with weight > 0 but score 0 can still be "top two" (e.g. quality 0, popularity 0, price 1 under defaults: the mockup says "price and quality") | Name only factors with a contribution above 0                                                | Saying a listing "scores highest on quality" with a quality score of 0 contradicts the data (US-6 AC3) |
| D2  | With two active factors, the trade-off can repeat a "highest" factor ("Scores highest on price and quality … weaker on quality")                        | Pick the trade-off only from active factors not already named as highest                     | Avoids self-contradictory text                                                                         |
| D3  | Weights are non-zero but every contribution is 0 (all active scores 0)                                                                                  | Lead sentence "Scores low on every factor under the current weights.", no trade-off sentence | The mockup has no copy for this; the alternative is an empty "highest" list                            |
| D4  | Ties in contribution or score                                                                                                                           | Fixed order price, quality, popularity                                                       | Determinism; matches the mockup's stable sort over `['price','quality','popularity']`                  |

## Acceptance criteria

| ID  | Requirement                                                                                                                                                              | Source                                                                         |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| E1  | With two or more factors contributing, the text starts "Scores highest on X and Y under the current weights.", with X the largest weighted contribution and Y the second | PRD US-6 AC1; DESIGN §6; mockup 286–288                                        |
| E2  | The same listing under different weights names different factors (the text follows the weights)                                                                          | US-4 AC1; DESIGN §6 ("under the current weights")                              |
| E3  | When only one factor contributes, it names one: "Scores highest on X under the current weights."                                                                         | Mockup 286–288; D1                                                             |
| E4  | A factor with weight 0 or score 0 is never named as a highest factor                                                                                                     | US-6 AC3; mockup 285; D1                                                       |
| E5  | "Trade-off: weaker on Z." is added for the lowest-scoring active factor not already named, only if its score is below 0.5 (0.5 exactly gives no trade-off)               | PRD US-6 AC1; DESIGN §6; D2                                                    |
| E6  | `matchType` EXACT adds "Matches the uploaded image."; SIMILAR adds nothing                                                                                               | DESIGN §6; mockup 290                                                          |
| E7  | All weights 0 gives "All weights are set to zero." (plus the match sentence if EXACT); all contributions 0 gives the D3 sentence                                         | Mockup 288; D3                                                                 |
| E8  | Deterministic: ties follow price, quality, popularity; repeated calls give the same text; inputs are not mutated; the text contains no digits (it cites no numbers)      | DESIGN §6; PRD AI features ("may only cite numbers from the listing data"); D4 |
| E9  | Every listing ranked from the recorded fixture `tests/fixtures/google-shopping/headphones.json` gets a non-empty explanation, using `rankListings` output with no I/O    | US-6 AC1 ("each card")                                                         |

Test names: `US-6 AC1 E1: …` … `US-6 AC1 E9: …`.

## Design

New file `src/lib/ranking/explain.ts` (imports only types from `./score` and `../sources/types`):

- `explainRank(entry: { factors: FactorScores; matchType: MatchType }, weights: Weights = DEFAULT_WEIGHTS): string`
- Display names are lowercase `price`, `quality`, `popularity`, as in the mockup.

New test file `src/lib/ranking/explain.test.ts`.

## Files

- Create: `src/lib/ranking/explain.ts`, `src/lib/ranking/explain.test.ts`, this plan, `docs/plans/6-why-this-rank.run-log.md`.
- No other file changes.

## Out of scope

- AI rephrasing, `POST /api/explain`, Zod schemas and the numeric post-check (US-6 AC3 beyond "no digits")
- Compare 3-bullet summary (US-6 AC2)
- Adding the text to `rankListings` output; card UI
- "Limited data" wording; new dependencies

## TDD sequence

0. `docs(plans): add plan for US-6 AC1 why-this-rank explanation`
1. `test(ranking): why-this-rank explanation template [red]`. Expected RED: `./explain` cannot be resolved
2. `feat(ranking): why-this-rank explanation template [green]`
3. `refactor(ranking): … [refactor]` only if a real improvement exists

## Verification

- RED: `npx vitest run src/lib/ranking/explain.test.ts` fails on the missing module; the rest of `npm test` stays green.
- GREEN: same file passes, then `npm test`.
- End: `npm run lint`, `npm run typecheck`, `npm test`, `npx vitest run --coverage` (`src/lib/ranking` ≥ 90 %, overall ≥ 70 %), `npx prettier --check` on the four files.
- Isolation: `git diff --name-only 92a82ac` lists only the four files above.
