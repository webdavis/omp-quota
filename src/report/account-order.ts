import type { UsageAccount } from "../readings/reading.ts";
import { providerNameOf } from "./provider-name.ts";

export function inReportOrder(accounts: UsageAccount[]): UsageAccount[] {
  return [...accounts].sort(
    (a, b) => Number(b.inUse) - Number(a.inUse) || providerNameOf(a.provider).localeCompare(providerNameOf(b.provider)),
  );
}
