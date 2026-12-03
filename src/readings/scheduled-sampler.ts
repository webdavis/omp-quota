import type { Clock } from "./clock.ts";
import type { ContextReader } from "./context-reader.ts";
import type { Recorder } from "./recorder.ts";
import type { UsageReader } from "./usage-reader.ts";
import { usageReadIsDue } from "../usage/usage-schedule.ts";

export class ScheduledSampler {
  constructor(
    private readonly contextReader: ContextReader,
    private readonly usageReader: UsageReader,
    private readonly store: Recorder & { viewedAgent(): string | undefined },
    private readonly clock: Clock,
  ) {}

  private lastAttempt: number | undefined;

  sampleContext(): void {
    this.store.recordContext(this.contextReader.read(this.store.viewedAgent()));
  }

  async sampleUsage(): Promise<boolean> {
    const now = this.clock.now();
    if (!usageReadIsDue(now, this.lastAttempt)) return false;
    this.lastAttempt = now;
    try {
      const windows = await this.usageReader.read();
      if (windows) this.store.recordUsage({ readAt: now, windows });
    } catch (error) {
      this.store.recordUsageError({ message: error instanceof Error ? error.message : String(error), at: now });
    }
    return true;
  }
}
