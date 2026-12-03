export function isStale(now: number, readAt: number): boolean {
  return now < readAt;
}
