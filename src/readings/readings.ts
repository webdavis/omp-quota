import type { ContextReading, ReadError, UsageReading, Wait } from "./reading.ts";

export interface Readings {
  context(): ContextReading | undefined;
  usage(): UsageReading | undefined;
  waits(): Wait[];
  usageError(): ReadError | undefined;
  contextError(): ReadError | undefined;
}
