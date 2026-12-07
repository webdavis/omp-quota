import { A_DAY, A_MINUTE, AN_HOUR } from "./durations.ts";

export function timeLeftOf(milliseconds: number): string {
  const days = Math.floor(milliseconds / A_DAY);
  const hours = Math.floor((milliseconds % A_DAY) / AN_HOUR);
  const minutes = Math.floor((milliseconds % AN_HOUR) / A_MINUTE);
  if (days > 0) return withoutAnEmptyUnit(`${days}d`, `${hours}h`, hours);
  return hours > 0 ? withoutAnEmptyUnit(`${hours}h`, `${minutes}m`, minutes) : `${minutes}m`;
}

function withoutAnEmptyUnit(larger: string, smaller: string, smallerCount: number): string {
  return smallerCount === 0 ? larger : `${larger} ${smaller}`;
}
