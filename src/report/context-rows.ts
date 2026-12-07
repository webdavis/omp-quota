import type { ContextReading } from "../readings/reading.ts";
import { countOf } from "./count.ts";
import type { ReportRow } from "./report-row.ts";

export function contextRowsOf(context: ContextReading): ReportRow[] {
  const used = `${countOf(context.tokens)} of ${countOf(context.windowTokens)} tokens`;
  return [
    { key: "context-used", value: [{ text: `${used} (${Math.round(context.percentOfWindow)}% of the window)` }] },
  ];
}
