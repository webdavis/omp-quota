import type { Snapshot } from "../../src/status/status-part.ts";
import type { StatusPart } from "../../src/status/status-part.ts";
import type { StatusPiece } from "../../src/status/status-piece.ts";

export class StatusPartSpy implements StatusPart {
  messages: { render: Snapshot }[] = [];

  constructor(private readonly pieces: StatusPiece[] = []) {}

  render(snapshot: Snapshot): StatusPiece[] {
    this.messages.push({ render: snapshot });
    return this.pieces;
  }
}
