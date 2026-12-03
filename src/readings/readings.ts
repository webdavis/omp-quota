import type { ContextReading, UsageReading, Wait } from "./snapshot.ts";

export interface Readings {
  context(): ContextReading | undefined;
  usage(): UsageReading | undefined;
  waits(): Wait[];
}
