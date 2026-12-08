import { expect, test } from "bun:test";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;

test(
  "omp still gives the helpers the report's buttons copy and open with",
  async () => {
    const { copyToClipboard } = await import("@oh-my-pi/pi-coding-agent/utils/clipboard");
    const { openPath } = await import("@oh-my-pi/pi-coding-agent/utils/open");

    expect([typeof copyToClipboard, typeof openPath]).toEqual(["function", "function"]);
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);
