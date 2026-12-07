import type { UsageWindow } from "../readings/reading.ts";
import type { ReportRow } from "./report-row.ts";
import type { ReportStyle } from "./report-style.ts";
import { toneOf } from "../status/share-figure.ts";
import { resetTextOf } from "./reset-text.ts";
import { usageBarOf } from "./usage-bar.ts";
import { windowNameOf } from "./window-name.ts";

export function windowRowOf(window: UsageWindow, now: number, style: ReportStyle): ReportRow {
  const percent = Math.round(window.usedFraction * 100);
  const tone = toneOf(percent, style.points);
  const used = {
    text: `${usageBarOf(window.usedFraction)} ${String(percent).padStart(3)}% used`,
    ...(tone ? { tone } : {}),
  };
  if (window.resetsAt === undefined) return { key: windowNameOf(window), value: [used] };
  const reset = { text: `   ${resetTextOf(window.resetsAt, now, style.timeZone)}` };
  return { key: windowNameOf(window), value: [used, reset] };
}
