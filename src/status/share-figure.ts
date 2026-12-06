import type { StatusPiece } from "./status-piece.ts";

export interface SharePoints {
  warnAt: number;
  alertAt: number;
}

export function shareFigureOf(share: number, points: SharePoints): StatusPiece {
  const percent = Math.round(share);
  if (percent >= points.alertAt) return { text: `${percent}%!`, tone: "error" };
  if (percent >= points.warnAt) return { text: `${percent}%`, tone: "warning" };
  return { text: `${percent}%` };
}
