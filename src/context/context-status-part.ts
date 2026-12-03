import type { Snapshot } from "../readings/snapshot.ts";
import { type SharePoints, shareFigureOf } from "../status/share-figure.ts";
import type { StatusPart } from "../status/status-part.ts";
import type { StatusPiece } from "../status/status-piece.ts";

export class ContextStatusPart implements StatusPart {
  constructor(private readonly points: SharePoints) {}

  render({ context }: Snapshot): StatusPiece[] {
    if (!context || context.ceilingPercentOfWindow === "unreadable") return [];
    const share =
      context.ceilingPercentOfWindow === "off"
        ? context.percentOfWindow
        : (context.percentOfWindow / context.ceilingPercentOfWindow) * 100;
    return [{ text: `ctx ${shareFigureOf(share, this.points).text}` }];
  }
}
