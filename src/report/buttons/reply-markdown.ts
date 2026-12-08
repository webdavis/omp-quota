import type { ReportButton, ReportPiece } from "../report-piece.ts";

const NO_BREAK_SPACE = "\u00a0";
const HARD_LINE_BREAK = "  \n";

export interface ReplyMarkdown {
  markdown: string;
  buttons: ReportButton[];
}

export function replyMarkdownOf(lines: ReportPiece[][], paint: (piece: ReportPiece) => string): ReplyMarkdown {
  const markdown = lines
    .map((line) => line.map((piece) => paint({ ...piece, text: piece.text.replaceAll(" ", NO_BREAK_SPACE) })).join(""))
    .join(HARD_LINE_BREAK);
  return { markdown, buttons: [] };
}
