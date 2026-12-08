import { expect, test } from "bun:test";
import { OmpCompactionCeiling } from "../../../src/context/omp-compaction-ceiling.ts";

test("asks omp for the ceiling with the model's window, and says there is none when omp gives none", () => {
  const asked: number[] = [];
  const sut = new OmpCompactionCeiling((_settings: string, contextWindow: number) => {
    asked.push(contextWindow);
    return contextWindow > 0 ? { thresholdPercent: 50 } : null;
  }, "settings");

  expect([sut.percentOf({ contextWindow: 1_000_000 }), sut.percentOf({ contextWindow: null })]).toEqual([50, null]);
  expect(asked).toEqual([1_000_000, 0]);
});
