import type { UsageAccount } from "../readings/reading.ts";
import { providerNameOf } from "./provider-name.ts";
import type { ReportRow } from "./report-row.ts";
import type { ReportStyle } from "./report-style.ts";

export function accountRowsOf(account: UsageAccount, now: number, style: ReportStyle): ReportRow[] {
  return [{ key: providerNameOf(account.provider), value: [{ text: `${account.plan}, ${account.email}` }] }];
}
