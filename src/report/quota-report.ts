import type { Clock } from "../readings/clock.ts";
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
    const usage = this.readings.usage();
    const accounts = inReportOrder(usage?.accounts ?? []).map((account) =>
      accountRowsOf(account, this.clock.now(), this.style),
    );
    const usageError = this.readings.usageError();
    const errors = usageError
      ? [
          {
            key: "last-usage-error",
            value: [{ text: `${usageError.message}, ${ageOf(usageError.at, this.clock.now())}` }],
          },
        ]
      : [];
    const rows = linesOf([contextRowsOf(this.readings.context()), ...(usage ? accounts : [NO_USAGE_YET]), errors]);
    return usage ? [...rows, [], [{ text: `read ${ageOf(usage.readAt, this.clock.now())}`, tone: "dim" }]] : rows;
  }
}
