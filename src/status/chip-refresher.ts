import type { Clock } from "../readings/clock.ts";
import type { Readings } from "../readings/readings.ts";
import type { Pane } from "./pane.ts";
import type { OfferedChips, Room } from "./room.ts";
import type { Snapshot, StatusPart } from "./status-part.ts";
import { type StatusPiece, textOf } from "./status-piece.ts";
import type { StatusSurface } from "./status-surface.ts";
import { TIERS_RICHEST_FIRST, type WidthTier, tierThatFits, widthTierOf } from "./width-tier.ts";

const SEPARATOR: StatusPiece = { text: "·", tone: "dim" };

export class ChipRefresher {
  private watching = false;
  private tierWithRoom: WidthTier | undefined;
  private offered: OfferedChips | undefined;

  constructor(
    private readonly readings: Readings,
    private readonly clock: Clock,
    private readonly pane: Pane,
    private readonly parts: StatusPart[],
    private readonly surface: StatusSurface,
    private readonly room: Room,
  ) {}

  refresh(): void {
    this.watchTheRoom();
    const readings = {
      now: this.clock.now(),
      context: this.readings.context(),
      usage: this.readings.usage(),
      waits: this.readings.waits(),
    };
    const chips = TIERS_RICHEST_FIRST.map((tier) => this.chipOf({ ...readings, tier }));
    const chip = chips[TIERS_RICHEST_FIRST.indexOf(this.tierWithRoom ?? widthTierOf(this.pane.columns()))] ?? [];
    if (chip.length === 0) {
      this.offered = undefined;
      return this.surface.clear();
    }
    this.offered = { shown: textOf(chip), chips: chips.map(textOf) };
    this.surface.show(chip);
  }

  private watchTheRoom(): void {
    if (this.watching) return;
    this.watching = true;
    this.room.watch(
      () => this.offered,
      (fits) => {
        this.tierWithRoom = tierThatFits(fits);
        this.refresh();
      },
    );
  }

  private chipOf(snapshot: Snapshot): StatusPiece[] {
    const spoken = this.parts.map((part) => part.render(snapshot)).filter((pieces) => pieces.length > 0);
    return spoken.flatMap((pieces, index) => (index === 0 ? pieces : [SEPARATOR, ...pieces]));
  }
}
