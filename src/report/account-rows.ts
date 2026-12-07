import type { UsageAccount } from "../readings/reading.ts";
import { providerNameOf } from "./provider-name.ts";
import type { ReportRow } from "./report-row.ts";
import type { ReportStyle } from "./report-style.ts";

export function accountRowsOf(account: UsageAccount, now: number, style: ReportStyle): ReportRow[] {
  const identity = [account.plan, account.email].filter((part) => part !== undefined).join(", ");
  return [{ key: providerNameOf(account.provider), value: [{ text: identity }] }];
}
