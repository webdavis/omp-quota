const INTERVAL = 60_000;

export function usageReadIsDue(now: number, lastRead: number | undefined): boolean {
  return lastRead === undefined || now - lastRead >= INTERVAL;
}
