import type { Snapshot, UsageWindow } from "../readings/snapshot.ts";
import { type SharePoints, shareFigureOf } from "../status/share-figure.ts";
import type { StatusPart } from "../status/status-part.ts";
import type { StatusPiece } from "../status/status-piece.ts";
import { type WidthTier, widthTierOf } from "../status/width-tier.ts";

const A_DAY = 86_400_000;

export interface ShowPoints {
  long: number;
  short: number;
}

export class UsageStatusPart implements StatusPart {
  constructor(
    private readonly points: SharePoints,
    private readonly showAt: ShowPoints,
  ) {}

  render({ usage, columns }: Snapshot): StatusPiece[] {
    const tier = widthTierOf(columns);
    if (!usage) return [];
    return usage.windows
      .filter((window) => this.isPastItsShowPoint(window))
      .map((window) => {
        const figure = shareFigureOf(window.usedFraction * 100, this.points);
        return { text: `${labelOf(window, tier)} ${figure.text}` };
      });
  }

  private isPastItsShowPoint(window: UsageWindow): boolean {
    const showAt = window.durationMilliseconds >= A_DAY ? this.showAt.long : this.showAt.short;
    return window.usedFraction * 100 >= showAt;
  }
}

function labelOf(window: UsageWindow, tier: WidthTier): string {
  if (!window.tier) return window.id;
  const initial = window.tier[0].toUpperCase();
  return tier === "full" ? initial + window.tier.slice(1) : initial;
}
