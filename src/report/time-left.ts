const A_MINUTE = 60_000;
const AN_HOUR = 60 * A_MINUTE;
const A_DAY = 24 * AN_HOUR;

export function timeLeftOf(milliseconds: number): string {
  const days = Math.floor(milliseconds / A_DAY);
  const hours = Math.floor((milliseconds % A_DAY) / AN_HOUR);
  const minutes = Math.floor((milliseconds % AN_HOUR) / A_MINUTE);
  return days > 0 ? `${days}d ${hours}h` : `${hours}h ${minutes}m`;
}
