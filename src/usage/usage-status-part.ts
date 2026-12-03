import type { Snapshot, UsageWindow } from "../readings/snapshot.ts";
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
    return usage.windows
      .filter((window) => this.isPastItsShowPoint(window))
      .map((window) => {
        const figure = shareFigureOf(window.usedFraction * 100, this.points);
        return { text: `${window.id} ${figure.text}` };
      });
  }

  private isPastItsShowPoint(window: UsageWindow): boolean {
    return window.usedFraction * 100 >= this.showAt.long;
  }
}
