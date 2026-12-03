export function countdownTo(reset: number, now: number): string | undefined {
  const milliseconds = reset - now;
  if (milliseconds >= 86_400_000) return `${Math.floor(milliseconds / 86_400_000)}d`;
  return `${Math.floor(milliseconds / 3_600_000)}h`;
}
