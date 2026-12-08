export type Tone = "dim" | "success" | "warning" | "error" | "highlight";

export interface StatusPiece {
  text: string;
  tone?: Tone;
}
