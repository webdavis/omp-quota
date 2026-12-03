import type { Readings } from "./readings.ts";
import type { Recorder } from "./recorder.ts";
import type { ContextReading, UsageReading, Wait } from "./snapshot.ts";

export class ReadingsStore implements Readings, Recorder {
  context(): ContextReading | undefined {
    return undefined;
  }

  usage(): UsageReading | undefined {
    return undefined;
  }

  waits(): Wait[] {
    return [];
  }

  recordContext(_reading: ContextReading | undefined): void {}

  recordUsage(_reading: UsageReading): void {}
}
