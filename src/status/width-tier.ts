export type WidthTier = "with email" | "full" | "short names" | "no countdown" | "no usage";

export function widthTierOf(columns: number): WidthTier {
  if (columns >= 200) return "with email";
  if (columns >= 160) return "full";
  if (columns >= 140) return "short names";
  if (columns >= 120) return "no countdown";
  return "no usage";
}

export function hasRoomForNames(tier: WidthTier): boolean {
  return tier === "full" || tier === "with email";
}
