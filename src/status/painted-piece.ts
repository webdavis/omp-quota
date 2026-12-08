import type { ExtensionTheme } from "@oh-my-pi/pi-coding-agent";
import type { StatusPiece, Tone } from "./status-piece.ts";

export type PieceTheme = Pick<ExtensionTheme, "fg" | "palette" | "italic">;

const PURPLE_SLOT = 5;

const PAINT_OF_TONE: Record<Tone, (theme: PieceTheme, text: string) => string> = {
  dim: (theme, text) => theme.fg("dim", text),
  success: (theme, text) => theme.fg("success", text),
  warning: (theme, text) => theme.fg("warning", text),
  error: (theme, text) => theme.fg("error", text),
  highlight: (theme, text) => theme.italic(theme.palette(PURPLE_SLOT, text)),
};

export function paintedWith(theme: PieceTheme, { text, tone }: StatusPiece): string {
  return tone ? PAINT_OF_TONE[tone](theme, text) : text;
}
