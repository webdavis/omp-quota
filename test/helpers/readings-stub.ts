import type { Readings } from "../../src/readings/readings.ts";
import type { ContextReading, UsageError, UsageReading, Wait } from "../../src/readings/reading.ts";

export class ReadingsStub implements Readings {
  latestContext: ContextReading | undefined;
  latestUsage: UsageReading | undefined;
  openWaits: Wait[] = [];
  lastUsageError: UsageError | undefined;
  lastContextError: UsageError | undefined;

  context(): ContextReading | undefined {
    return this.latestContext;
  }

  usage(): UsageReading | undefined {
    return this.latestUsage;
  }

  waits(): Wait[] {
    return this.openWaits;
  }

  usageError(): UsageError | undefined {
    return this.lastUsageError;
  }

  contextError(): UsageError | undefined {
    return this.lastContextError;
  }
}
