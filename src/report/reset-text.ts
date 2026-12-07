import { timeLeftOf } from "./time-left.ts";

export function resetTextOf(resetsAt: number, now: number, timeZone: string | undefined): string {
  const parts = new Intl.DateTimeFormat("en-US", { weekday: "short", hour: "numeric", minute: "2-digit", timeZone })
    .formatToParts(resetsAt)
    .reduce<Record<string, string>>((named, { type, value }) => ({ ...named, [type]: value }), {});
  const moment = `${parts.weekday} ${parts.hour}:${parts.minute} ${parts.dayPeriod}`;
  return resetsAt > now ? `resets ${moment} (in ${timeLeftOf(resetsAt - now)})` : `resets ${moment}`;
}
