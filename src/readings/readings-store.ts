import type { Clock } from "./clock.ts";
import type { ContextReader } from "./context-reader.ts";
import type { Readings } from "./readings.ts";
import type { Recorder } from "./recorder.ts";
import type { ContextReading, ReadError, UsageReading, Wait } from "./reading.ts";
import type { UsageReader } from "./usage-reader.ts";
import type { Warnings } from "./warnings.ts";

const USAGE_INTERVAL = 60_000;

export class ReadingsStore implements Readings, Recorder {
  private latestContext: ContextReading | undefined;
  private latestUsage: UsageReading | undefined;
  private latestReadError: ReadError | undefined;
  private latestContextError: ReadError | undefined;
  private readonly open = new Map<string, Wait>();
  private viewed: string | undefined;
  private lastUsageAttempt: number | undefined;

  constructor(
    private readonly contextReader: ContextReader,
    private readonly usageReader: UsageReader,
    private readonly clock: Clock,
    private readonly warnings: Warnings,
  ) {}

  context(): ContextReading | undefined {
    return this.latestContext;
  }

  usage(): UsageReading | undefined {
    return this.latestUsage;
  }

  usageError(): ReadError | undefined {
    return this.latestReadError;
  }

  contextError(): ReadError | undefined {
    return this.latestContextError;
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
    try {
      this.latestContext = this.contextReader.read(this.viewed);
    } catch (error) {
      this.latestContext = undefined;
      this.latestContextError = { message: messageOf(error), at: this.clock.now() };
      this.warnings.warn(`omp-quota: couldn't read the context: ${messageOf(error)}`);
    }
  }

  async sampleUsage(): Promise<boolean> {
    const now = this.clock.now();
    if (this.lastUsageAttempt !== undefined && now - this.lastUsageAttempt < USAGE_INTERVAL) return false;
    this.lastUsageAttempt = now;
    try {
      const accounts = await this.usageReader.read();
      if (accounts) this.latestUsage = { readAt: now, accounts };
    } catch (error) {
      this.latestReadError = { message: messageOf(error), at: now };
      this.warnings.warn(`omp-quota: couldn't read usage: ${messageOf(error)}`);
    }
    return true;
  }
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
