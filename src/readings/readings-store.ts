import type { Readings } from "./readings.ts";
import type { Recorder } from "./recorder.ts";
import type { ContextReading, UsageReading, Wait, UsageError } from "./snapshot.ts";

export class ReadingsStore implements Readings, Recorder {
  private latestContext: ContextReading | undefined;
  private latestUsage: UsageReading | undefined;
  private readonly open = new Map<string, Wait>();
  private latestUsageError: UsageError | undefined;

  context(): ContextReading | undefined {
    return this.latestContext;
  }

  usage(): UsageReading | undefined {
    return this.latestUsage;
  }

  waits(): Wait[] {
    return [...this.open.values()];
  }

  openWait(key: string, wait: Wait): void {
    this.open.set(key, wait);
  }

  closeWait(key: string): void {
    this.open.delete(key);
  }

  usageError(): UsageError | undefined {
    return this.latestUsageError;
  }

  recordUsageError(error: UsageError): void {
    this.latestUsageError = error;
  }

  recordContext(reading: ContextReading | undefined): void {
    this.latestContext = reading;
  }

  recordUsage(reading: UsageReading): void {
    this.latestUsage = reading;
  }
}
