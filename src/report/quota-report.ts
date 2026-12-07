import type { Clock } from "../readings/clock.ts";
import type { ReadError } from "../readings/reading.ts";
import type { Readings } from "../readings/readings.ts";
import type { StatusPiece } from "../status/status-piece.ts";
import { inReportOrder } from "./account-order.ts";
import { accountRowsOf } from "./account-rows.ts";
import { ageOf } from "./age.ts";
import { contextRowsOf } from "./context-rows.ts";
import { linesOf } from "./report-layout.ts";
import type { ReportRow } from "./report-row.ts";
import type { ReportStyle } from "./report-style.ts";

const NO_USAGE_YET: ReportRow[] = [{ key: "usage", value: [{ text: "not read yet" }] }];

export class QuotaReport {
  constructor(
    private readonly readings: Readings,
    private readonly clock: Clock,
    private readonly style: ReportStyle,
  ) {}

  lines(): StatusPiece[][] {
    const now = this.clock.now();
    const usage = this.readings.usage();
    const rows = linesOf([contextRowsOf(this.readings.context()), ...this.usageGroups(now), this.errors(now)]);
    return usage ? [...rows, [], [{ text: `read ${ageOf(usage.readAt, now)}`, tone: "dim" }]] : rows;
  }

  private usageGroups(now: number): ReportRow[][] {
    const usage = this.readings.usage();
    if (!usage) return [NO_USAGE_YET];
    return inReportOrder(usage.accounts).map((account) => accountRowsOf(account, now, this.style));
  }

  private errors(now: number): ReportRow[] {
    return [
      ...errorRowsOf("last-usage-error", this.readings.usageError(), now),
      ...errorRowsOf("last-context-error", this.readings.contextError(), now),
    ];
  }
}

function errorRowsOf(key: string, error: ReadError | undefined, now: number): ReportRow[] {
  return error ? [{ key, value: [{ text: `${error.message}, ${ageOf(error.at, now)}` }] }] : [];
}
