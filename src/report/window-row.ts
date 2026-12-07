import type { UsageWindow } from "../readings/reading.ts";
import type { ReportRow } from "./report-row.ts";
import type { ReportStyle } from "./report-style.ts";
import { usageBarOf } from "./usage-bar.ts";
import { windowNameOf } from "./window-name.ts";

export function windowRowOf(window: UsageWindow, now: number, style: ReportStyle): ReportRow {
  const percent = String(Math.round(window.usedFraction * 100)).padStart(3);
  return { key: windowNameOf(window), value: [{ text: `${usageBarOf(window.usedFraction)} ${percent}% used` }] };
}
