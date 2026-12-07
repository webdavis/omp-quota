import type { ContextReading, UsageAccount, UsageReading, UsageWindow } from "../../src/readings/reading.ts";
import type { Snapshot } from "../../src/status/status-part.ts";
import { A_WIDE_PANE } from "./pane-widths.ts";
import { A_DAY, AN_HOUR } from "./usage-times.ts";

export function aSnapshot(overrides: Partial<Snapshot> = {}): Snapshot {
  return { now: 0, columns: A_WIDE_PANE, waits: [], ...overrides };
}

export function aContext(overrides: Partial<ContextReading> = {}): ContextReading {
  return { tokens: 170_000, windowTokens: 1_000_000, percentOfWindow: 17, ceilingPercentOfWindow: 50, ...overrides };
}

export function aLongWindow(overrides: Partial<UsageWindow> = {}): UsageWindow {
  return { id: "7d", durationMilliseconds: 7 * A_DAY, usedFraction: 0.45, ...overrides };
}

export function aShortWindow(overrides: Partial<UsageWindow> = {}): UsageWindow {
  return { id: "5h", durationMilliseconds: 5 * AN_HOUR, usedFraction: 0.6, ...overrides };
}

export function anAccount(overrides: Partial<UsageAccount> = {}): UsageAccount {
  return { provider: "anthropic", inUse: true, windows: [aLongWindow()], ...overrides };
}

export function aUsage(windows: UsageWindow[], readAt = 0): UsageReading {
  return { readAt, accounts: [anAccount({ windows })] };
}
