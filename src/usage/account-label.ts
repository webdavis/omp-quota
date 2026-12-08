import type { UsageAccount } from "../readings/reading.ts";
import type { StatusPiece } from "../status/status-piece.ts";
import { hasRoomForNames, type WidthTier } from "../status/width-tier.ts";

export function accountLabelOf(account: UsageAccount, tier: WidthTier): StatusPiece[] {
  const parts = [hasRoomForNames(tier) ? account.plan : undefined, emailOf(account, tier)].filter(
    (part) => part !== undefined,
  );
  return parts.length > 0 ? [{ text: parts.join(" "), tone: "dim" }] : [];
}

function emailOf({ email }: UsageAccount, tier: WidthTier): string | undefined {
  if (tier === "with whole email") return email;
  return tier === "with email" ? email?.split("@")[0] : undefined;
}
