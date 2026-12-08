import type { UsageWindow } from "../readings/reading.ts";
import type { StatusPiece } from "../status/status-piece.ts";

const POINTS_THAT_SHOW = 10;
const POINTS_THAT_ALERT = 25;

export function paceOf(window: UsageWindow, now: number): StatusPiece | undefined {
  if (window.resetsAt === undefined) return undefined;
  const resetsAt = window.resetsAt;
  const elapsed = Math.min(1, Math.max(0, 1 - (resetsAt - now) / window.durationMilliseconds));
  const points = Math.round((window.usedFraction - elapsed) * 100);
  if (points <= -POINTS_THAT_SHOW) return { text: `↓${-points}%`, tone: "dim" };
  if (points < POINTS_THAT_SHOW) return undefined;
  return { text: `↑${points}%`, tone: points >= POINTS_THAT_ALERT ? "error" : "warning" };
}
