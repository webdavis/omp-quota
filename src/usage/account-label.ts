import type { UsageAccount } from "../readings/reading.ts";
import type { StatusPiece } from "../status/status-piece.ts";
import type { TierShows } from "../status/width-tier.ts";

export function accountLabelOf(account: UsageAccount, shows: TierShows): StatusPiece[] {
  const parts = [shows.namesBarsAndPace ? account.plan : undefined, emailOf(account, shows)].filter(
    (part) => part !== undefined,
  );
  return parts.length > 0 ? [{ text: parts.join(" "), tone: "dim" }] : [];
}

function emailOf({ email }: UsageAccount, shows: TierShows): string | undefined {
  if (shows.email === "whole") return email;
  return shows.email === "before the @" ? email?.split("@")[0] : undefined;
}
