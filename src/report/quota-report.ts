import type { Clock } from "../readings/clock.ts";
import type { Readings } from "../readings/readings.ts";
import type { StatusPiece } from "../status/status-piece.ts";
import { contextRowsOf } from "./context-rows.ts";
import { linesOf } from "./report-layout.ts";
import type { ReportStyle } from "./report-style.ts";

export class QuotaReport {
  constructor(
    private readonly readings: Readings,
    private readonly clock: Clock,
    private readonly style: ReportStyle,
  ) {}

  lines(): StatusPiece[][] {
    return linesOf([contextRowsOf(this.readings.context())]);
  }
}
