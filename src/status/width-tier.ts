export type WidthTier = "with whole email" | "with email" | "full" | "short names" | "no countdown" | "no usage";

export const TIERS_RICHEST_FIRST: readonly WidthTier[] = [
  "with whole email",
  "with email",
  "full",
  "short names",
  "no countdown",
  "no usage",
];

// omp drops the whole status when it does not fit beside the left side of the bar, so the long tiers need room for both.
export function widthTierOf(columns: number): WidthTier {
  if (columns >= 240) return "with email";
  if (columns >= 200) return "full";
  if (columns >= 140) return "short names";
  if (columns >= 120) return "no countdown";
  return "no usage";
}

export function hasRoomForNames(tier: WidthTier): boolean {
  return tier === "full" || tier === "with email" || tier === "with whole email";
}

export function tierThatFits(fitsByTier: readonly boolean[]): WidthTier {
  return TIERS_RICHEST_FIRST[fitsByTier.indexOf(true)] ?? "no usage";
}
