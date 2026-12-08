import type { ContextReading } from "../readings/reading.ts";
import { countOf } from "./count.ts";
import type { ReportRow } from "./report-row.ts";

export function contextRowsOf(context: ContextReading | undefined): ReportRow[] {
  if (!context) return [{ key: "context-used", value: [{ text: "not read yet" }] }];
  const used = `${countOf(context.tokens)} of ${countOf(context.windowTokens)} tokens`;
  return [
    { key: "context-used", value: [{ text: `${used} (${Math.round(context.percentOfWindow)}% of the window)` }] },
    ...compactionRowsOf(context),
  ];
}

function compactionRowsOf({ tokens, windowTokens, ceilingPercentOfWindow }: ContextReading): ReportRow[] {
  if (ceilingPercentOfWindow === "off") return [];
  if (ceilingPercentOfWindow === "unreadable") return [{ key: "compacts-at", value: [{ text: "unreadable" }] }];
  const ceilingTokens = (windowTokens * ceilingPercentOfWindow) / 100;
  return [
    {
      key: "compacts-at",
      value: [{ text: `${countOf(ceilingTokens)} tokens (${ceilingPercentOfWindow}% of the window)` }],
    },
    { key: "until-compaction", value: [{ text: `${countOf(Math.max(0, ceilingTokens - tokens))} tokens` }] },
  ];
}
