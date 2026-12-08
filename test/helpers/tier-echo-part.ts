import type { Snapshot, StatusPart } from "../../src/status/status-part.ts";
import type { StatusPiece } from "../../src/status/status-piece.ts";

export class TierEchoPart implements StatusPart {
  render({ tier }: Snapshot): StatusPiece[] {
    return [{ text: tier }];
  }
}
