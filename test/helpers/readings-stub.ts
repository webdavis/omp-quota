import type { Readings } from "../../src/readings/readings.ts";
import type { ContextReading, ReadError, UsageReading, Wait } from "../../src/readings/reading.ts";

export class ReadingsStub implements Readings {
  latestContext: ContextReading | undefined;
  latestUsage: UsageReading | undefined;
  openWaits: Wait[] = [];
  lastReadError: ReadError | undefined;
  lastContextError: ReadError | undefined;

  context(): ContextReading | undefined {
    return this.latestContext;
  }

  usage(): UsageReading | undefined {
    return this.latestUsage;
  }

  waits(): Wait[] {
    return this.openWaits;
  }

  usageError(): ReadError | undefined {
    return this.lastReadError;
  }

  contextError(): ReadError | undefined {
    return this.lastContextError;
  }
}
