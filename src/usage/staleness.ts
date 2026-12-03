const STALE_AGE = 12 * 60_000;

export function isStale(now: number, readAt: number): boolean {
  return now - readAt >= STALE_AGE;
}
