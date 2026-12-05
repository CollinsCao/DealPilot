// "Why this rank" template (PRD US-6 AC1, AI features fallback; DESIGN §6;
// plan docs/plans/6-why-this-rank.md D1–D4). Pure: reruns on every slider move.

import type { MatchType } from "../sources/types";
import { DEFAULT_WEIGHTS, type FactorScores, type Weights } from "./score";

// Fixed order doubles as the tie-break (D4); sort() is stable.
const FACTORS = ["price", "quality", "popularity"] as const;
type Factor = (typeof FACTORS)[number];

const TRADE_OFF_BELOW = 0.5;

export function explainRank(
  entry: { factors: FactorScores; matchType: MatchType },
  weights: Weights = DEFAULT_WEIGHTS,
): string {
  const sentences = [rankSentences(entry.factors, weights)];
  if (entry.matchType === "EXACT")
    sentences.push("Matches the uploaded image.");
  return sentences.join(" ");
}

function rankSentences(factors: FactorScores, weights: Weights): string {
  // A factor with weight 0 plays no part in the score, so it is never cited.
  const active = FACTORS.filter((k) => weights[k] > 0);
  if (active.length === 0) return "All weights are set to zero.";

  const contribution = (k: Factor) => weights[k] * factors[k];
  // D1: a factor that adds nothing is not something the listing "scores" on.
  const strong = [...active]
    .sort((a, b) => contribution(b) - contribution(a))
    .filter((k) => contribution(k) > 0)
    .slice(0, 2);
  // D3
  if (strong.length === 0)
    return "Scores low on every factor under the current weights.";

  const lead = `Scores highest on ${strong.join(" and ")} under the current weights.`;
  // D2: the trade-off never repeats a factor just named as a strength.
  const weak = active
    .filter((k) => !strong.includes(k))
    .sort((a, b) => factors[a] - factors[b])[0];
  if (weak === undefined || factors[weak] >= TRADE_OFF_BELOW) return lead;
  return `${lead} Trade-off: weaker on ${weak}.`;
}
