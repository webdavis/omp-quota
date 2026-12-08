export type Tone = "dim" | "success" | "warning" | "error" | "accent" | "highlight";

export interface StatusPiece {
  text: string;
  tone?: Tone;
}

export const PIECE_GAP = " ";

export function textOf(pieces: readonly StatusPiece[]): string {
  return pieces.map((piece) => piece.text).join(PIECE_GAP);
}
