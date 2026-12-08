import type { ContextReading } from "../readings/reading.ts";

export function isPricedHigher({ tokens, longContext }: ContextReading): boolean {
  if (longContext === undefined) return false;
  return tokens > longContext.inputThreshold || (longContext.inclusive && tokens === longContext.inputThreshold);
}
