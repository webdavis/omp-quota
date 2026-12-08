import type { ExtensionTheme } from "@oh-my-pi/pi-coding-agent";
import type { StatusPiece } from "./status-piece.ts";

export type PieceTheme = Pick<ExtensionTheme, "fg" | "palette" | "italic">;

const PURPLE_SLOT = 5;

export function paintedWith(theme: PieceTheme, { text, tone }: StatusPiece): string {
  if (tone === "highlight") return theme.italic(theme.palette(PURPLE_SLOT, text));
  return tone ? theme.fg(tone, text) : text;
}
