export type Tone = "dim" | "warning" | "error" | "accent";

export interface StatusPiece {
  text: string;
  tone?: Tone;
}
