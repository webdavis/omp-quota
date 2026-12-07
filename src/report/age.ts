const A_MINUTE = 60_000;

export function ageOf(at: number, now: number): string {
  return `${Math.floor((now - at) / A_MINUTE)}m ago`;
}
