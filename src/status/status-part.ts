import type { Snapshot } from "../readings/snapshot.ts";
import type { StatusPiece } from "./status-piece.ts";

export interface StatusPart {
  render(snapshot: Snapshot): StatusPiece[];
}
