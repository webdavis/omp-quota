import type { ContextReading, UsageError, UsageReading, Wait } from "./snapshot.ts";

export interface Recorder {
  recordContext(reading: ContextReading | undefined): void;
  recordUsage(reading: UsageReading): void;
  openWait(key: string, wait: Wait): void;
  closeWait(key: string): void;
  recordUsageError(error: UsageError): void;
  view(agentId: string | undefined): void;
}
