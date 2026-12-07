import type { UsageWindow } from "../readings/reading.ts";

const NAMES: Record<string, string> = { "7d": "this-week", "5h": "5-hour-limit" };

export function windowNameOf(window: UsageWindow): string {
  return window.tier ?? NAMES[window.id] ?? "this-week";
}
