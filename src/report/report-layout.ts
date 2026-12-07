import type { StatusPiece } from "../status/status-piece.ts";
import type { ReportRow } from "./report-row.ts";

const GAP_AFTER_THE_LONGEST_KEY = 3;

export function linesOf(groups: ReportRow[][]): StatusPiece[][] {
  const rows = groups.flat();
  const valueColumn = Math.max(...rows.map(({ key }) => `${key}:`.length)) + GAP_AFTER_THE_LONGEST_KEY;
  return rows.map(({ key, value }) => [{ text: (key ? `${key}:` : "").padEnd(valueColumn) }, ...value]);
}
