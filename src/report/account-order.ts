import type { UsageAccount } from "../readings/reading.ts";

export function inReportOrder(accounts: UsageAccount[]): UsageAccount[] {
  return [...accounts].sort((a, b) => Number(b.inUse) - Number(a.inUse));
}
