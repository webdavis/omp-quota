import type { Snapshot } from "../readings/snapshot.ts";
import { type SharePoints, shareFigureOf } from "../status/share-figure.ts";
import type { StatusPart } from "../status/status-part.ts";
import type { StatusPiece } from "../status/status-piece.ts";

export class ContextStatusPart implements StatusPart {
  constructor(private readonly points: SharePoints) {}

  render({ context }: Snapshot): StatusPiece[] {
    if (!context) return [{ text: "ctx –", tone: "dim" }];
    if (context.ceilingPercentOfWindow === "unreadable") return [{ text: `ctx ${Math.round(context.tokens / 1000)}K` }];
    const share =
      context.ceilingPercentOfWindow === "off"
        ? context.percentOfWindow
        : (context.percentOfWindow / context.ceilingPercentOfWindow) * 100;
    const pastThePriceThreshold =
      context.longContextThreshold !== undefined && context.tokens > context.longContextThreshold;
    return [{ text: `ctx ${shareFigureOf(share, this.points).text}${pastThePriceThreshold ? " 2×" : ""}` }];
  }
}
