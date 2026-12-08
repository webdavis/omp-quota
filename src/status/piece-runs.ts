import type { StatusPiece } from "./status-piece.ts";

export const PIECE_GAP = " ";
const DOT: StatusPiece = { text: "·", tone: "dim" };

export function joinedWithDots(groups: readonly StatusPiece[][]): StatusPiece[] {
  return groups
    .filter((pieces) => pieces.length > 0)
    .flatMap((pieces, index) => (index === 0 ? pieces : [DOT, ...pieces]));
}

export function textOf(pieces: readonly StatusPiece[]): string {
  return pieces.map((piece) => piece.text).join(PIECE_GAP);
}
