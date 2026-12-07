import type { ReportRow } from "../../src/report/report-row.ts";
import type { ReportStyle } from "../../src/report/report-style.ts";

export function textOfRow(rows: ReportRow[], key: string): string | undefined {
  return rows
    .find((row) => row.key === key)
    ?.value.map(({ text }) => text)
    .join("");
}

export function aStyle(overrides: Partial<ReportStyle> = {}): ReportStyle {
  return { points: { warnAt: 80, alertAt: 95 }, timeZone: "UTC", ...overrides };
}
