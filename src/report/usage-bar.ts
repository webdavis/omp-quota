const CELLS = 10;

export function usageBarOf(usedFraction: number): string {
  const filled = Math.floor(usedFraction * CELLS);
  return "█".repeat(filled) + "░".repeat(CELLS - filled);
}
