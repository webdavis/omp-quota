export type WidthTier = "full" | "short names" | "no countdown" | "no usage";

export function widthTierOf(columns: number): WidthTier {
  return columns >= 0 ? "full" : "full";
}
