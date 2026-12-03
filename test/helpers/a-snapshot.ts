import type { ContextReading, Snapshot } from "../../src/readings/snapshot.ts";
import { A_WIDE_PANE } from "./pane-widths.ts";

export function aSnapshot(overrides: Partial<Snapshot> = {}): Snapshot {
  return { now: 0, columns: A_WIDE_PANE, waits: [], ...overrides };
}

export function aContext(overrides: Partial<ContextReading> = {}): ContextReading {
  return { tokens: 170_000, percentOfWindow: 17, ceilingPercentOfWindow: 50, ...overrides };
}
