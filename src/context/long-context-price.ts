import type { ContextReading } from "../readings/reading.ts";

export function isPricedHigher({ tokens, longContext }: ContextReading): boolean {
  return longContext !== undefined && tokens > longContext.inputThreshold;
}
