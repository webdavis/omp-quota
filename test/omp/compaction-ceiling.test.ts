import { expect, test } from "bun:test";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;

test(
  "omp still gives the compaction ceiling for a model, as a percent of its window",
  async () => {
    const { Settings } = await import("@oh-my-pi/pi-coding-agent");
    const { getSessionCompactionBoundaries } = await import("@oh-my-pi/pi-coding-agent/session/context-usage-runtime");

    const boundaries = getSessionCompactionBoundaries(Settings.isolated(), 1_000_000);

    expect(typeof boundaries?.thresholdPercent).toBe("number");
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);
