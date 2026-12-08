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

export interface TierShows {
  usage: boolean;
  countdown: boolean;
  namesBarsAndPace: boolean;
  email: "whole" | "before the @" | "none";
}

const SHOWS_OF_TIER: Record<WidthTier, TierShows> = {
  "with whole email": { usage: true, countdown: true, namesBarsAndPace: true, email: "whole" },
  "with email": { usage: true, countdown: true, namesBarsAndPace: true, email: "before the @" },
  full: { usage: true, countdown: true, namesBarsAndPace: true, email: "none" },
  "short names": { usage: true, countdown: true, namesBarsAndPace: false, email: "none" },
  "no countdown": { usage: true, countdown: false, namesBarsAndPace: false, email: "none" },
  "no usage": { usage: false, countdown: false, namesBarsAndPace: false, email: "none" },
};

export function showsOf(tier: WidthTier): TierShows {
  return SHOWS_OF_TIER[tier];
}

export function tierThatFits(fitsByTier: readonly boolean[]): WidthTier {
  return TIERS_RICHEST_FIRST[fitsByTier.indexOf(true)] ?? "no usage";
}
