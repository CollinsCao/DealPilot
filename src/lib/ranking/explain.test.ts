import { describe, expect, it } from "vitest";
import fixture from "../../../tests/fixtures/google-shopping/headphones.json";
import { normalizeShoppingResults } from "../sources/google-shopping/normalize";
import type { MatchType } from "../sources/types";
import { explainRank } from "./explain";
import { PRESETS } from "./presets";
import { rankListings } from "./rank";
import type { FactorScores, Weights } from "./score";

// Factor scores are given directly, so each weighted contribution (w × s) can
// be checked by hand in the comment next to each case.
const entry = (
  price: number,
  quality: number,
  popularity: number,
  matchType: MatchType = "SIMILAR",
): { factors: FactorScores; matchType: MatchType } => ({
  factors: { price, quality, popularity },
  matchType,
});

const w = (price: number, quality: number, popularity: number): Weights => ({
  price,
  quality,
  popularity,
});

const presetWeights = (id: string): Weights => {
  const preset = PRESETS.find((p) => p.id === id);
  if (!preset) throw new Error(`missing preset ${id}`);
  return { ...preset.weights };
};

describe("explainRank: top factors", () => {
  it("US-6 AC1 E1: names the two largest weighted contributions, largest first", () => {
    // default 30/45/25 → price 27, quality 36, popularity 15
    expect(explainRank(entry(0.9, 0.8, 0.6))).toBe(
      "Scores highest on quality and price under the current weights.",
    );
  });

  it("US-6 AC1 E1: uses DEFAULT_WEIGHTS when no weights are passed", () => {
    expect(explainRank(entry(0.9, 0.8, 0.6))).toBe(
      explainRank(entry(0.9, 0.8, 0.6), w(30, 45, 25)),
    );
  });

  it("US-6 AC1 E2: names different factors when the weights change", () => {
    const e = entry(0.9, 0.8, 0.6);
    // Lowest price 70/20/10 → 63, 16, 6
    expect(explainRank(e, presetWeights("lowest-price"))).toBe(
      "Scores highest on price and quality under the current weights.",
    );
    // Most popular 15/25/60 → 13.5, 20, 36
    expect(explainRank(e, presetWeights("most-popular"))).toBe(
      "Scores highest on popularity and quality under the current weights.",
    );
  });

  it("US-6 AC1 E3: names one factor when only one weight is active", () => {
    expect(explainRank(entry(0.7, 0.9, 0.9), w(1, 0, 0))).toBe(
      "Scores highest on price under the current weights.",
    );
  });

  it("US-6 AC1 E3: names one factor when the others score 0", () => {
    // default → 30, 0, 0; quality and popularity tie at 0, quality comes first
    expect(explainRank(entry(1, 0, 0))).toBe(
      "Scores highest on price under the current weights. Trade-off: weaker on quality.",
    );
  });

  it("US-6 AC1 E4: never names a factor whose weight is 0", () => {
    // 50/50/0 → 10, 15, 0; popularity scores 1 but carries no weight
    const text = explainRank(entry(0.2, 0.3, 1), w(50, 50, 0));
    expect(text).toBe(
      "Scores highest on quality and price under the current weights.",
    );
    expect(text).not.toContain("popularity");
  });

  it("US-6 AC1 E4: never names a factor whose score is 0 as a highest factor", () => {
    // default → 30, 0, 22.5
    expect(explainRank(entry(1, 0, 0.9))).toBe(
      "Scores highest on price and popularity under the current weights. Trade-off: weaker on quality.",
    );
  });
});

describe("explainRank: trade-off", () => {
  it("US-6 AC1 E5: adds the trade-off when the weakest factor scores below 0.5", () => {
    // default → 30, 40.5, 5
    expect(explainRank(entry(1, 0.9, 0.2))).toBe(
      "Scores highest on quality and price under the current weights. Trade-off: weaker on popularity.",
    );
    expect(explainRank(entry(1, 0.9, 0.49))).toContain(
      "Trade-off: weaker on popularity.",
    );
  });

  it("US-6 AC1 E5: adds no trade-off at exactly 0.5", () => {
    expect(explainRank(entry(1, 0.9, 0.5))).toBe(
      "Scores highest on quality and price under the current weights.",
    );
  });

  it("US-6 AC1 E5: never names a highest factor as the trade-off", () => {
    // 50/50/0 → 45, 15; quality 0.3 is low but already named
    expect(explainRank(entry(0.9, 0.3, 0), w(50, 50, 0))).toBe(
      "Scores highest on price and quality under the current weights.",
    );
  });
});

describe("explainRank: match type", () => {
  it("US-6 AC1 E6: adds the image sentence for an exact match, last", () => {
    expect(explainRank(entry(1, 0.9, 0.2, "EXACT"))).toBe(
      "Scores highest on quality and price under the current weights. Trade-off: weaker on popularity. Matches the uploaded image.",
    );
  });

  it("US-6 AC1 E6: adds nothing for a similar match", () => {
    expect(explainRank(entry(1, 0.9, 0.2, "SIMILAR"))).not.toContain(
      "uploaded image",
    );
  });
});

describe("explainRank: zero cases", () => {
  it("US-6 AC1 E7: says so when all weights are 0", () => {
    expect(explainRank(entry(1, 1, 1), w(0, 0, 0))).toBe(
      "All weights are set to zero.",
    );
    expect(explainRank(entry(1, 1, 1, "EXACT"), w(0, 0, 0))).toBe(
      "All weights are set to zero. Matches the uploaded image.",
    );
  });

  it("US-6 AC1 E7: says it scores low when every contribution is 0", () => {
    expect(explainRank(entry(0, 0, 0))).toBe(
      "Scores low on every factor under the current weights.",
    );
    // only price is weighted, and price scores 0
    expect(explainRank(entry(0, 1, 1, "EXACT"), w(1, 0, 0))).toBe(
      "Scores low on every factor under the current weights. Matches the uploaded image.",
    );
  });
});

describe("explainRank: determinism", () => {
  it("US-6 AC1 E8: breaks contribution ties in the order price, quality, popularity", () => {
    expect(explainRank(entry(0.6, 0.6, 0.6), w(1, 1, 1))).toBe(
      "Scores highest on price and quality under the current weights.",
    );
    expect(explainRank(entry(0.4, 0.6, 0.6), w(0, 1, 1))).toBe(
      "Scores highest on quality and popularity under the current weights.",
    );
  });

  it("US-6 AC1 E8: returns the same text every time and does not mutate inputs", () => {
    const e = Object.freeze({
      factors: Object.freeze({ price: 1, quality: 0.9, popularity: 0.2 }),
      matchType: "EXACT" as const,
    });
    const weights = Object.freeze(w(30, 45, 25));
    const first = explainRank(e, weights);
    expect(explainRank(e, weights)).toBe(first);
    expect(e.factors).toStrictEqual({
      price: 1,
      quality: 0.9,
      popularity: 0.2,
    });
    expect(weights).toStrictEqual({ price: 30, quality: 45, popularity: 25 });
  });

  it("US-6 AC1 E8: never cites a number", () => {
    const levels = [0, 0.25, 0.5, 0.75, 1];
    const weightSets = [w(30, 45, 25), w(0, 0, 0), w(1, 0, 0), w(15, 25, 60)];
    for (const p of levels)
      for (const q of levels)
        for (const pop of levels)
          for (const weights of weightSets)
            expect(explainRank(entry(p, q, pop, "EXACT"), weights)).not.toMatch(
              /\d/,
            );
  });
});

describe("explainRank: recorded fixture", () => {
  it("US-6 AC1 E9: explains every ranked listing from the fixture", () => {
    const { ranked } = rankListings(normalizeShoppingResults(fixture), {
      budget: 300,
    });
    expect(ranked.length).toBeGreaterThan(0);
    for (const listing of ranked) {
      expect(explainRank(listing)).toMatch(
        /^Scores (highest on [a-z]+( and [a-z]+)?|low on every factor) under the current weights\./,
      );
    }
  });
});
