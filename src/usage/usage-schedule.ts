export function usageReadIsDue(now: number, lastRead: number | undefined): boolean {
  return now >= 0 && lastRead === undefined;
}
