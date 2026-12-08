import type { ContextReading, UsageReading, Wait } from "../readings/reading.ts";
import type { StatusPiece } from "./status-piece.ts";
import type { WidthTier } from "./width-tier.ts";

export interface Snapshot {
  now: number;
  tier: WidthTier;
  context?: ContextReading;
  usage?: UsageReading;
  waits: Wait[];
}

export interface StatusPart {
  render(snapshot: Snapshot): StatusPiece[];
}
