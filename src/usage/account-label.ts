import type { UsageAccount } from "../readings/reading.ts";
import type { StatusPiece } from "../status/status-piece.ts";
import { hasRoomForNames, type WidthTier } from "../status/width-tier.ts";

export function accountLabelOf(account: UsageAccount, tier: WidthTier): StatusPiece[] {
  const parts = [
    hasRoomForNames(tier) ? account.plan : undefined,
    tier === "with email" ? account.email?.split("@")[0] : undefined,
  ].filter((part) => part !== undefined);
  return parts.length > 0 ? [{ text: parts.join(" "), tone: "dim" }] : [];
}
