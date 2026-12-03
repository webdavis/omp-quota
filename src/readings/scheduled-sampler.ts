import type { Clock } from "./clock.ts";
import type { ContextReader } from "./context-reader.ts";
import type { Recorder } from "./recorder.ts";
import type { UsageReader } from "./usage-reader.ts";

export class ScheduledSampler {
  constructor(
    private readonly contextReader: ContextReader,
    private readonly usageReader: UsageReader,
    private readonly store: Recorder & { viewedAgent(): string | undefined },
    private readonly clock: Clock,
  ) {}

  sampleContext(): void {
    this.store.recordContext(this.contextReader.read(this.store.viewedAgent()));
  }

  async sampleUsage(): Promise<boolean> {
    await this.usageReader.read();
    return true;
  }
}
