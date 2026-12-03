import type { Snapshot } from "../readings/snapshot.ts";
import type { StatusPart } from "../status/status-part.ts";
import type { StatusPiece } from "../status/status-piece.ts";

export class AttentionStatusPart implements StatusPart {
  render(_snapshot: Snapshot): StatusPiece[] {
    return [];
  }
}
