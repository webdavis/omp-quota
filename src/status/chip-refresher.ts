import type { Clock } from "../readings/clock.ts";
import type { Readings } from "../readings/readings.ts";
import type { Pane } from "./pane.ts";
import type { StatusPart } from "./status-part.ts";
import type { StatusPiece } from "./status-piece.ts";
import type { StatusSurface } from "./status-surface.ts";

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
      columns: this.pane.columns(),
      context: this.readings.context(),
      usage: this.readings.usage(),
      waits: this.readings.waits(),
    };
    for (const part of this.parts) part.render(snapshot);
  }
}
