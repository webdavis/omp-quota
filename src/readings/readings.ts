import type { ContextReading, UsageError, UsageReading, Wait } from "./snapshot.ts";

export interface Readings {
  context(): ContextReading | undefined;
  usage(): UsageReading | undefined;
  waits(): Wait[];
  usageError(): UsageError | undefined;
  viewedAgent(): string | undefined;
}
