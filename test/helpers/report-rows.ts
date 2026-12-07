import type { ReportRow } from "../../src/report/report-row.ts";
import type { ReportStyle } from "../../src/report/report-style.ts";
import type { StatusPiece } from "../../src/status/status-piece.ts";

export function textOfRow(rows: ReportRow[], key: string): string | undefined {
  return rows
    .find((row) => row.key === key)
    ?.value.map(({ text }) => text)
    .join("");
}

export function aStyle(overrides: Partial<ReportStyle> = {}): ReportStyle {
  return { points: { warnAt: 80, alertAt: 95 }, timeZone: "UTC", ...overrides };
}

export function textOfLines(lines: StatusPiece[][]): string[] {
  return lines.map((line) => line.map(({ text }) => text).join(""));
}
