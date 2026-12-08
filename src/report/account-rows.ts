import type { UsageAccount } from "../readings/reading.ts";
import { providerNameOf } from "./provider-name.ts";
import type { StatusPiece } from "../status/status-piece.ts";
import type { ReportRow } from "./report-row.ts";
import type { ReportStyle } from "./report-style.ts";
import { windowRowOf } from "./window-row.ts";

const IN_USE: StatusPiece = { text: "   ← used by this session", tone: "highlight" };

export function accountRowsOf(account: UsageAccount, now: number, style: ReportStyle): ReportRow[] {
  const identity = [account.plan, account.email].filter((part) => part !== undefined).join(", ");
  return [
    { key: providerNameOf(account.provider), value: [{ text: identity }, ...(account.inUse ? [IN_USE] : [])] },
    ...account.windows.map((window) => windowRowOf(window, now, style)),
  ];
}
