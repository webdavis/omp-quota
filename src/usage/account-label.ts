import type { UsageAccount } from "../readings/reading.ts";
import type { StatusPiece } from "../status/status-piece.ts";
import { hasRoomForNames, type WidthTier } from "../status/width-tier.ts";

export function accountLabelOf(account: UsageAccount, tier: WidthTier): StatusPiece[] {
  return account.plan && hasRoomForNames(tier) ? [{ text: account.plan, tone: "dim" }] : [];
}
