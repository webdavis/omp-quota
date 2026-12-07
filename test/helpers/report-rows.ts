import type { ReportRow } from "../../src/report/report-row.ts";

export function textOfRow(rows: ReportRow[], key: string): string | undefined {
  return rows
    .find((row) => row.key === key)
    ?.value.map(({ text }) => text)
    .join("");
}
