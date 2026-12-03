import type { Readings } from "./readings.ts";
import type { Recorder } from "./recorder.ts";
import type { ContextReading, UsageReading, Wait } from "./snapshot.ts";

export class ReadingsStore implements Readings, Recorder {
  private latestContext: ContextReading | undefined;

  context(): ContextReading | undefined {
    return this.latestContext;
  }

  usage(): UsageReading | undefined {
    return undefined;
  }

  waits(): Wait[] {
    return [];
  }

  recordContext(reading: ContextReading | undefined): void {
    this.latestContext = reading;
  }

  recordUsage(_reading: UsageReading): void {}
}
