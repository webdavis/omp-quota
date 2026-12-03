export function countdownTo(reset: number, now: number): string | undefined {
  const milliseconds = reset - now;
  return `${Math.floor(milliseconds / 86_400_000)}d`;
}
