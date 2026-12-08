export type Tone = "dim" | "success" | "warning" | "error" | "accent" | "highlight";

export interface StatusPiece {
  text: string;
  tone?: Tone;
}
