import { A_MINUTE, A_SECOND } from "./durations.ts";

export function ageOf(at: number, now: number): string {
  const age = now - at;
  return age < A_MINUTE ? `${Math.floor(age / A_SECOND)}s ago` : `${Math.floor(age / A_MINUTE)}m ago`;
}
