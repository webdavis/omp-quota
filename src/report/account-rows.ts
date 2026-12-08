import type { UsageAccount } from "../readings/reading.ts";
import { providerNameOf } from "./provider-name.ts";
import type { StatusPiece } from "../status/status-piece.ts";
import type { ReportPiece } from "./report-piece.ts";
import type { ReportRow } from "./report-row.ts";
import type { ReportStyle } from "./report-style.ts";
import { usagePageOf } from "./usage-page.ts";
import { windowRowOf } from "./window-row.ts";

const IN_USE: StatusPiece = { text: "   ← used by this session", tone: "highlight" };

export function accountRowsOf(account: UsageAccount, now: number, style: ReportStyle): ReportRow[] {
  const usagePage = usagePageOf(account.provider);
  return [
    {
      key: providerNameOf(account.provider),
      value: [...identityOf(account), ...(account.inUse ? [IN_USE] : [])],
      ...(usagePage === undefined ? {} : { opens: usagePage }),
    },
    ...account.windows.map((window) => windowRowOf(window, now, style)),
  ];
}

function identityOf({ plan, email }: UsageAccount): ReportPiece[] {
  const copiesEmail: ReportPiece[] = email === undefined ? [] : [{ text: email, button: { copies: email } }];
  if (plan === undefined) return copiesEmail;
  return email === undefined ? [{ text: plan }] : [{ text: `${plan}, ` }, ...copiesEmail];
}
