export function countdownTo(reset: number, now: number): string | undefined {
  const milliseconds = reset - now;
  if (milliseconds <= 0) return undefined;
  if (milliseconds >= 86_400_000) return `${Math.floor(milliseconds / 86_400_000)}d`;
  if (milliseconds >= 3_600_000) return `${Math.floor(milliseconds / 3_600_000)}h`;
  return `${Math.ceil(milliseconds / 60_000)}m`;
}
