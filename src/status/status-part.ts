import type { ContextReading, UsageReading, Wait } from "../readings/reading.ts";
import type { StatusPiece } from "./status-piece.ts";

export interface Snapshot {
  now: number;
  columns: number;
  context?: ContextReading;
  usage?: UsageReading;
  waits: Wait[];
}

export interface StatusPart {
  render(snapshot: Snapshot): StatusPiece[];
}
