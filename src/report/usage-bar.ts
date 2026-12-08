const CELLS = 10;

export function usageBarOf(usedFraction: number, cells = CELLS): string {
  const filled = Math.min(cells, Math.floor(usedFraction * cells));
  return "█".repeat(filled) + "░".repeat(cells - filled);
}
