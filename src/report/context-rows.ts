import type { ContextReading } from "../readings/reading.ts";
import { countOf } from "./count.ts";
import type { ReportRow } from "./report-row.ts";

export function contextRowsOf(context: ContextReading): ReportRow[] {
  const used = `${countOf(context.tokens)} of ${countOf(context.windowTokens)} tokens`;
  const ceilingTokens = (context.windowTokens * Number(context.ceilingPercentOfWindow)) / 100;
  return [
    { key: "context-used", value: [{ text: `${used} (${Math.round(context.percentOfWindow)}% of the window)` }] },
    {
      key: "compacts-at",
      value: [{ text: `${countOf(ceilingTokens)} tokens (${context.ceilingPercentOfWindow}% of the window)` }],
    },
    { key: "until-compaction", value: [{ text: `${countOf(ceilingTokens - context.tokens)} tokens` }] },
  ];
}
