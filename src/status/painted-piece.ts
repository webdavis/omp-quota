import type { ExtensionTheme } from "@oh-my-pi/pi-coding-agent";
import type { StatusPiece } from "./status-piece.ts";

export type PieceTheme = Pick<ExtensionTheme, "fg">;

export function paintedWith(theme: PieceTheme, { text, tone }: StatusPiece): string {
  return tone ? theme.fg(tone, text) : text;
}
