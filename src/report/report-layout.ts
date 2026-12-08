import type { ReportPiece } from "./report-piece.ts";
import type { ReportRow } from "./report-row.ts";

const GAP_AFTER_THE_LONGEST_KEY = 3;
const A_BLANK_LINE: ReportPiece[] = [];

export function linesOf(groups: ReportRow[][]): ReportPiece[][] {
  const valueColumn = Math.max(...groups.flat().map(({ key }) => `${key}:`.length)) + GAP_AFTER_THE_LONGEST_KEY;
  return groups
    .filter((rows) => rows.length > 0)
    .flatMap((rows, index) => [
      ...(index === 0 ? [] : [A_BLANK_LINE]),
      ...rows.map((row) => [...keyPiecesOf(row, valueColumn), ...row.value]),
    ]);
}

function keyPiecesOf({ key, opens }: ReportRow, valueColumn: number): ReportPiece[] {
  const label = key ? `${key}:` : "";
  if (opens === undefined) return [{ text: label.padEnd(valueColumn) }];
  return [{ text: label, button: { opens } }, { text: " ".repeat(valueColumn - label.length) }];
}
