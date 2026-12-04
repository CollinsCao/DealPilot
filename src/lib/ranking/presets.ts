// Weight presets (PRD §Ranking; DESIGN §4 sidebar, §6). Pure: no I/O.

import type { Weights } from "./score";

export type PresetId =
  | "balanced"
  | "lowest-price"
  | "best-quality"
  | "most-popular";

export type Preset = {
  readonly id: PresetId;
  readonly label: string;
  readonly weights: Readonly<Weights>;
};

// Frozen so a slider edit on picked weights can never alter a definition.
const preset = (id: PresetId, label: string, weights: Weights): Preset =>
  Object.freeze({ id, label, weights: Object.freeze(weights) });

export const PRESETS: readonly Preset[] = Object.freeze([
  preset("balanced", "Balanced", { price: 35, quality: 35, popularity: 30 }),
  preset("lowest-price", "Lowest price", {
    price: 70,
    quality: 20,
    popularity: 10,
  }),
  preset("best-quality", "Best quality", {
    price: 15,
    quality: 65,
    popularity: 20,
  }),
  preset("most-popular", "Most popular", {
    price: 15,
    quality: 25,
    popularity: 60,
  }),
]);

// DESIGN §6: pressed only on an exact match, so proportional weights that rank
// identically still leave every preset unpressed.
export function pressedPreset(weights: Weights): PresetId | null {
  const match = PRESETS.find(
    (p) =>
      p.weights.price === weights.price &&
      p.weights.quality === weights.quality &&
      p.weights.popularity === weights.popularity,
  );
  return match ? match.id : null;
}
