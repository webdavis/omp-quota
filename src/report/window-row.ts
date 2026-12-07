import type { UsageWindow } from "../readings/reading.ts";
import type { ReportRow } from "./report-row.ts";
import type { ReportStyle } from "./report-style.ts";
import { resetTextOf } from "./reset-text.ts";
import { usageBarOf } from "./usage-bar.ts";
import { windowNameOf } from "./window-name.ts";

export function windowRowOf(window: UsageWindow, now: number, style: ReportStyle): ReportRow {
  const percent = String(Math.round(window.usedFraction * 100)).padStart(3);
  const used = { text: `${usageBarOf(window.usedFraction)} ${percent}% used` };
  if (window.resetsAt === undefined) return { key: windowNameOf(window), value: [used] };
  const reset = { text: `   ${resetTextOf(window.resetsAt, now, style.timeZone)}` };
  return { key: windowNameOf(window), value: [used, reset] };
}
