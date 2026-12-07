const A_SECOND = 1_000;
const A_MINUTE = 60 * A_SECOND;

export function ageOf(at: number, now: number): string {
  const age = now - at;
  return age < A_MINUTE ? `${Math.floor(age / A_SECOND)}s ago` : `${Math.floor(age / A_MINUTE)}m ago`;
}
