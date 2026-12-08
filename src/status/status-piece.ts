export type Tone = "dim" | "success" | "warning" | "error" | "accent";

export interface StatusPiece {
  text: string;
  tone?: Tone;
}
