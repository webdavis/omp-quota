import type { ContextReading, UsageError, UsageReading, Wait } from "./reading.ts";

export interface Readings {
  context(): ContextReading | undefined;
  usage(): UsageReading | undefined;
  waits(): Wait[];
  usageError(): UsageError | undefined;
  contextError(): UsageError | undefined;
}
