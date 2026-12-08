import type { ReportButton, ReportPiece } from "../report-piece.ts";

export const LINK_SCHEME = "omp-quota";
const OUR_LINK = new RegExp(`^${LINK_SCHEME}:(?:copy|open)/(\\d+)$`);
const NO_BREAK_SPACE = "\u00a0";
const HARD_LINE_BREAK = "  \n";
const MARKDOWN_MARKS = /[\\`*_[\]<]/g;

export class ReportLinks {
  private drawn: ReportButton[] = [];

  markdownOf(lines: ReportPiece[][], paint: (piece: ReportPiece) => string): string {
    const drawn: ReportButton[] = [];
    const markdownOfPiece = (piece: ReportPiece): string => {
      const painted = paint({ ...piece, text: asTyped(piece.text) });
      if (!piece.button) return painted;
      drawn.push(piece.button);
      return `[${painted}](${linkOf(piece.button, drawn.length - 1)})`;
    };
    const markdown = lines.map((line) => line.map(markdownOfPiece).join("")).join(HARD_LINE_BREAK);
    this.drawn = drawn;
    return markdown;
  }

  buttonOf(url: string): ReportButton | undefined {
    const [, place] = OUR_LINK.exec(url) ?? [];
    return place === undefined ? undefined : this.drawn[Number(place)];
  }
}

function linkOf(button: ReportButton, place: number): string {
  return `${LINK_SCHEME}:${"copies" in button ? "copy" : "open"}/${place}`;
}

function asTyped(text: string): string {
  return text.replace(MARKDOWN_MARKS, "\\$&").replaceAll(" ", NO_BREAK_SPACE);
}
