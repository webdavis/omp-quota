export type Tone = "dim" | "warning" | "error";

export interface StatusPiece {
  text: string;
  tone?: Tone;
}
