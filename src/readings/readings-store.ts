import type { Clock } from "./clock.ts";
import type { ContextReader } from "./context-reader.ts";
import type { Readings } from "./readings.ts";
import type { ContextReading, UsageError, UsageReading, Wait } from "./reading.ts";
import type { UsageReader } from "./usage-reader.ts";

const USAGE_INTERVAL = 60_000;

export class ReadingsStore implements Readings {
  private latestContext: ContextReading | undefined;
  private latestUsage: UsageReading | undefined;
  private latestUsageError: UsageError | undefined;
  private readonly open = new Map<string, Wait>();
  private viewed: string | undefined;
  private lastUsageAttempt: number | undefined;

  constructor(
    private readonly contextReader: ContextReader,
    private readonly usageReader: UsageReader,
    private readonly clock: Clock,
  ) {}

  context(): ContextReading | undefined {
    return this.latestContext;
  }

  usage(): UsageReading | undefined {
    return this.latestUsage;
  }

  usageError(): UsageError | undefined {
    return this.latestUsageError;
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

  view(agentId: string | undefined): void {
    this.viewed = agentId;
    this.latestContext = undefined;
  }

  sampleContext(): void {
    this.latestContext = this.contextReader.read(this.viewed);
  }

  async sampleUsage(): Promise<boolean> {
    const now = this.clock.now();
    if (this.lastUsageAttempt !== undefined && now - this.lastUsageAttempt < USAGE_INTERVAL) return false;
    this.lastUsageAttempt = now;
    try {
      const windows = await this.usageReader.read();
      if (windows) this.latestUsage = { readAt: now, windows };
    } catch (error) {
      this.latestUsageError = { message: error instanceof Error ? error.message : String(error), at: now };
    }
    return true;
  }
}
