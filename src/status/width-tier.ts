export type WidthTier = "full" | "short names" | "no countdown" | "no usage";

export function widthTierOf(columns: number): WidthTier {
  if (columns >= 160) return "full";
  if (columns >= 140) return "short names";
  return "no countdown";
}
