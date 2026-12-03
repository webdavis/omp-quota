export type WidthTier = "full" | "short names" | "no countdown" | "no usage";

export function widthTierOf(columns: number): WidthTier {
  if (columns >= 160) return "full";
  return "short names";
}
