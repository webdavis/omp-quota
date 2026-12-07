import type { StatusPiece } from "../status/status-piece.ts";
import type { ReportRow } from "./report-row.ts";

const GAP_AFTER_THE_LONGEST_KEY = 3;
const A_BLANK_LINE: StatusPiece[] = [];

export function linesOf(groups: ReportRow[][]): StatusPiece[][] {
  const valueColumn = Math.max(...groups.flat().map(({ key }) => `${key}:`.length)) + GAP_AFTER_THE_LONGEST_KEY;
  return groups
    .filter((rows) => rows.length > 0)
    .flatMap((rows, index) => [
      ...(index === 0 ? [] : [A_BLANK_LINE]),
      ...rows.map(({ key, value }) => [{ text: (key ? `${key}:` : "").padEnd(valueColumn) }, ...value]),
    ]);
}
