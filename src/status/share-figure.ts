import type { StatusPiece } from "./status-piece.ts";

export interface SharePoints {
  warnAt: number;
  alertAt: number;
}

export function shareFigureOf(share: number, _points: SharePoints): StatusPiece {
  return { text: `${share}%` };
}
