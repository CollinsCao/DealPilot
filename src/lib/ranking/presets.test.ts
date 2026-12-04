import { describe, expect, it } from "vitest";
import type { Listing } from "../sources/types";
import { PRESETS, pressedPreset, type PresetId } from "./presets";
import { rankListings } from "./rank";
import { DEFAULT_WEIGHTS } from "./score";

const listing = (id: string, overrides: Partial<Listing> = {}): Listing => ({
  id,
  source: "google-shopping",
  platform: "AMAZON",
  storeName: "Amazon.com",
  title: `Listing ${id}`,
  price: 100,
  url: `https://www.amazon.com/dp/${id}`,
  rating: 4.5,
  reviewCount: 5_000,
  shipping: null,
  returnDays: null,
  imageUrl: null,
  gtin: null,
  brand: null,
  model: null,
  matchType: "SIMILAR",
  ...overrides,
});

const presetWeights = (id: PresetId) => {
  const preset = PRESETS.find((p) => p.id === id);
  if (!preset) throw new Error(`missing preset ${id}`);
  return { ...preset.weights };
};

describe("weight presets", () => {
  it("US-4 AC1 P1: lists the four presets in sidebar order with PRD weights", () => {
    expect(PRESETS).toEqual([
      {
        id: "balanced",
        label: "Balanced",
        weights: { price: 35, quality: 35, popularity: 30 },
      },
      {
        id: "lowest-price",
        label: "Lowest price",
        weights: { price: 70, quality: 20, popularity: 10 },
      },
      {
        id: "best-quality",
        label: "Best quality",
        weights: { price: 15, quality: 65, popularity: 20 },
      },
      {
        id: "most-popular",
        label: "Most popular",
        weights: { price: 15, quality: 25, popularity: 60 },
      },
    ]);
  });

  it.each(PRESETS.map((p) => [p.id, p] as const))(
    "US-4 AC1 P2: reports %s as pressed when the weights equal it exactly",
    (id, preset) => {
      expect(pressedPreset({ ...preset.weights })).toBe(id);
    },
  );

  it("US-4 AC1 P3: presses no preset for the default weights 30/45/25", () => {
    expect(pressedPreset(DEFAULT_WEIGHTS)).toBeNull();
  });

  it("US-4 AC1 P3: presses no preset when one weight is one slider step off", () => {
    expect(
      pressedPreset({ price: 35, quality: 35, popularity: 35 }),
    ).toBeNull();
    expect(
      pressedPreset({ price: 65, quality: 20, popularity: 10 }),
    ).toBeNull();
  });

  it("US-4 AC1 P3: presses no preset for proportional but unequal weights", () => {
    expect(
      pressedPreset({ price: 70, quality: 70, popularity: 60 }),
    ).toBeNull();
  });

  it("US-4 AC1 P4: freezes the preset list, each preset and its weights", () => {
    expect(Object.isFrozen(PRESETS)).toBe(true);
    for (const preset of PRESETS) {
      expect(Object.isFrozen(preset)).toBe(true);
      expect(Object.isFrozen(preset.weights)).toBe(true);
    }
  });

  it("US-4 AC1 P4: editing picked weights leaves the preset unchanged", () => {
    const picked = presetWeights("balanced");
    picked.price = 50;
    expect(presetWeights("balanced")).toEqual({
      price: 35,
      quality: 35,
      popularity: 30,
    });
    expect(pressedPreset(picked)).toBeNull();
  });

  it("US-4 AC1 P5: re-ranks the same listings locally when the preset changes", () => {
    const listings = [
      listing("cheap", { price: 50, rating: 4.1, reviewCount: 2_000 }),
      listing("premium", { price: 200, rating: 4.9, reviewCount: 2_000 }),
    ];

    const byPrice = rankListings(listings, {
      weights: presetWeights("lowest-price"),
    });
    const byQuality = rankListings(listings, {
      weights: presetWeights("best-quality"),
    });

    expect(byPrice.ranked[0].id).toBe("cheap");
    expect(byQuality.ranked[0].id).toBe("premium");
  });
});
