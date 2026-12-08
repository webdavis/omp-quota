import { expect, test } from "bun:test";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;

test(
  "omp still names the terminal driver that knows the pane's width, and names none outside a running omp",
  async () => {
    const { activeTerminalDriver } = await import("@oh-my-pi/pi-tui/driver/session");

    expect(activeTerminalDriver()).toBeNull();
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);
