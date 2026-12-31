export interface ModalityInput {
  name: string;
  /** 0-100, higher means more likely authentic. */
  score: number;
  /** Relative weight, must be positive. */
  weight: number;
}

export interface TrustResult {
  score: number;
  verdict: "likely-authentic" | "uncertain" | "likely-manipulated";
  disagreement: number;
  usedModalities: string[];
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/**
 * Combine per-modality scores into one trust score.
 *
 * The weighted mean is pulled towards 50 (uncertain) when modalities
 * disagree, because conflicting evidence should lower confidence rather
 * than average out to a firm verdict. The pull is capped so a single
 * outlier cannot erase strong agreement elsewhere.
 */
export function combineTrustScores(inputs: ModalityInput[]): TrustResult {
  const usable = inputs.filter(
    (input) =>
      Number.isFinite(input.score) &&
      Number.isFinite(input.weight) &&
      input.weight > 0,
  );
  if (usable.length === 0) {
    return {
      score: 50,
      verdict: "uncertain",
      disagreement: 0,
      usedModalities: [],
    };
  }

  const totalWeight = usable.reduce((sum, input) => sum + input.weight, 0);
  const mean =
    usable.reduce(
      (sum, input) => sum + clamp(input.score, 0, 100) * input.weight,
      0,
    ) / totalWeight;

  const variance =
    usable.reduce(
      (sum, input) =>
        sum + input.weight * (clamp(input.score, 0, 100) - mean) ** 2,
      0,
    ) / totalWeight;
  const disagreement = Math.sqrt(variance);

  // Up to 15 points of pull towards uncertain at high disagreement.
  const pull = clamp(disagreement / 4, 0, 15);
  const score = Math.round(clamp(mean + Math.sign(50 - mean) * pull, 0, 100));

  const verdict =
    score >= 70
      ? "likely-authentic"
      : score <= 40
        ? "likely-manipulated"
        : "uncertain";

  return {
    score,
    verdict,
    disagreement: Math.round(disagreement * 10) / 10,
    usedModalities: usable.map((input) => input.name),
  };
}
