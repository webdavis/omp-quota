import type { StatusPiece, Tone } from "./status-piece.ts";

export interface SharePoints {
  warnAt: number;
  alertAt: number;
}

export function shareFigureOf(share: number, points: SharePoints): StatusPiece {
  const percent = Math.round(share);
  const tone = toneOf(percent, points);
  return { text: tone === "error" ? `${percent}%!` : `${percent}%`, ...(tone ? { tone } : {}) };
}

export function toneOf(percent: number, points: SharePoints): Tone | undefined {
  if (percent >= points.alertAt) return "error";
  if (percent >= points.warnAt) return "warning";
  return undefined;
}
