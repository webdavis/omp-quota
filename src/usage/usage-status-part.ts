import type { Snapshot } from "../readings/snapshot.ts";
import { type SharePoints, shareFigureOf } from "../status/share-figure.ts";
import type { StatusPart } from "../status/status-part.ts";
import type { StatusPiece } from "../status/status-piece.ts";

export interface ShowPoints {
  long: number;
  short: number;
}

export class UsageStatusPart implements StatusPart {
  constructor(
    private readonly points: SharePoints,
    private readonly showAt: ShowPoints,
  ) {}

  render({ usage }: Snapshot): StatusPiece[] {
    if (!usage) return [];
    return usage.windows.map((window) => {
      const figure = shareFigureOf(window.usedFraction * 100, this.points);
      return { text: `${window.id} ${figure.text}` };
    });
  }
}
