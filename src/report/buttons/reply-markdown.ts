import type { ReportButton, ReportPiece } from "../report-piece.ts";

export const LINK_SCHEME = "omp-quota";
const NO_BREAK_SPACE = "\u00a0";
const HARD_LINE_BREAK = "  \n";

export interface ReplyMarkdown {
  markdown: string;
  buttons: ReportButton[];
}

export function replyMarkdownOf(lines: ReportPiece[][], paint: (piece: ReportPiece) => string): ReplyMarkdown {
  const buttons: ReportButton[] = [];
  const markdownOf = (piece: ReportPiece): string => {
    const painted = paint({ ...piece, text: piece.text.replaceAll(" ", NO_BREAK_SPACE) });
    if (!piece.button) return painted;
    buttons.push(piece.button);
    return `[${painted}](${LINK_SCHEME}:${"copies" in piece.button ? "copy" : "open"}/${buttons.length - 1})`;
  };
  const markdown = lines.map((line) => line.map(markdownOf).join("")).join(HARD_LINE_BREAK);
  return { markdown, buttons };
}
