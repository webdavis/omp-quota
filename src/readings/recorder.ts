import type { ContextReading, UsageReading } from "./snapshot.ts";

export interface Recorder {
  recordContext(reading: ContextReading | undefined): void;
  recordUsage(reading: UsageReading): void;
}
