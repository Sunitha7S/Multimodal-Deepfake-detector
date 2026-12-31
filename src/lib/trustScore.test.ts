import { describe, expect, it } from "vitest";
import { combineTrustScores } from "./trustScore";

describe("combineTrustScores", () => {
  it("returns uncertain when there is no usable evidence", () => {
    const result = combineTrustScores([]);
    expect(result.score).toBe(50);
    expect(result.verdict).toBe("uncertain");
  });

  it("keeps a high score when modalities agree", () => {
    const result = combineTrustScores([
      { name: "visual", score: 90, weight: 2 },
      { name: "temporal", score: 86, weight: 1 },
    ]);
    expect(result.verdict).toBe("likely-authentic");
    expect(result.score).toBeGreaterThanOrEqual(80);
  });

  it("pulls towards uncertain when modalities disagree", () => {
    const agreed = combineTrustScores([
      { name: "visual", score: 80, weight: 1 },
      { name: "audio", score: 80, weight: 1 },
    ]);
    const conflicted = combineTrustScores([
      { name: "visual", score: 95, weight: 1 },
      { name: "audio", score: 65, weight: 1 },
    ]);
    expect(conflicted.score).toBeLessThan(agreed.score);
    expect(conflicted.disagreement).toBeGreaterThan(agreed.disagreement);
  });

  it("ignores invalid inputs and clamps scores", () => {
    const result = combineTrustScores([
      { name: "visual", score: 140, weight: 1 },
      { name: "audio", score: Number.NaN, weight: 1 },
      { name: "temporal", score: 10, weight: 0 },
    ]);
    expect(result.usedModalities).toEqual(["visual"]);
    expect(result.score).toBe(100);
  });

  it("flags likely manipulation on low agreeing scores", () => {
    const result = combineTrustScores([
      { name: "visual", score: 20, weight: 2 },
      { name: "structural", score: 30, weight: 1 },
    ]);
    expect(result.verdict).toBe("likely-manipulated");
  });
});
