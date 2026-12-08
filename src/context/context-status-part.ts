import type { Snapshot } from "../status/status-part.ts";
import { type SharePoints, shareFigureOf } from "../status/share-figure.ts";
import type { StatusPart } from "../status/status-part.ts";
import type { StatusPiece } from "../status/status-piece.ts";

export class ContextStatusPart implements StatusPart {
  constructor(private readonly points: SharePoints) {}

  render({ context }: Snapshot): StatusPiece[] {
    if (!context) return [{ text: "ctx n/a", tone: "dim" }];
    if (context.ceilingPercentOfWindow === "unreadable") return [{ text: `ctx ${Math.round(context.tokens / 1000)}K` }];
    const share =
      context.ceilingPercentOfWindow === "off"
        ? context.percentOfWindow
        : (context.percentOfWindow / context.ceilingPercentOfWindow) * 100;
    const figure = shareFigureOf(share, this.points);
    const pastThePriceThreshold =
      context.longContextThreshold !== undefined && context.tokens > context.longContextThreshold;
    return [{ ...figure, text: `ctx ${figure.text}${pastThePriceThreshold ? " 2×" : ""}` }];
  }
}
