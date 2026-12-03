import type { StatusPiece } from "./status-piece.ts";

export interface SharePoints {
  warnAt: number;
  alertAt: number;
}

export function shareFigureOf(share: number, points: SharePoints): StatusPiece {
  if (share >= points.alertAt) return { text: `${share}%!`, tone: "error" };
  if (share >= points.warnAt) return { text: `${share}%`, tone: "warning" };
  return { text: `${share}%` };
}
