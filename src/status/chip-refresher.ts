import type { Clock } from "../readings/clock.ts";
import type { Readings } from "../readings/readings.ts";
import type { Pane } from "./pane.ts";
import type { StatusPart } from "./status-part.ts";
import type { StatusPiece } from "./status-piece.ts";
import type { StatusSurface } from "./status-surface.ts";
import { widthTierOf } from "./width-tier.ts";

const SEPARATOR: StatusPiece = { text: "·", tone: "dim" };

export class ChipRefresher {
  constructor(
    private readonly readings: Readings,
    private readonly clock: Clock,
    private readonly pane: Pane,
    private readonly parts: StatusPart[],
    private readonly surface: StatusSurface,
  ) {}

  refresh(): void {
    const snapshot = {
      now: this.clock.now(),
      tier: widthTierOf(this.pane.columns()),
      context: this.readings.context(),
      usage: this.readings.usage(),
      waits: this.readings.waits(),
    };
    const spoken = this.parts.map((part) => part.render(snapshot)).filter((pieces) => pieces.length > 0);
    if (spoken.length === 0) return this.surface.clear();
    this.surface.show(spoken.flatMap((pieces, index) => (index === 0 ? pieces : [SEPARATOR, ...pieces])));
  }
}
