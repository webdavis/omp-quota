import type { Clock } from "../readings/clock.ts";
import type { Readings } from "../readings/readings.ts";

const A_MINUTE = 60_000;

export class QuotaCommand {
  constructor(
    private readonly readings: Readings,
    private readonly clock: Clock,
  ) {}

  text(): string {
    return [this.contextLine(), this.usageLine(), ...this.errorLines()].join("\n");
  }

  private contextLine(): string {
    const context = this.readings.context();
    if (!context) return "context: not read yet";
    const ceiling =
      typeof context.ceilingPercentOfWindow === "number"
        ? `compaction at ${context.ceilingPercentOfWindow}%`
        : `compaction ceiling ${context.ceilingPercentOfWindow}`;
    return `context: ${context.tokens} tokens, ${Math.round(context.percentOfWindow)}% of the window, ${ceiling}`;
  }

  private usageLine(): string {
    const usage = this.readings.usage();
    if (!usage) return "usage: not read yet";
    const windows = (usage.accounts.find(({ inUse }) => inUse)?.windows ?? []).map(
      (window) => `${window.tier ?? window.id} ${Math.round(window.usedFraction * 100)}%`,
    );
    return `usage: ${windows.join(", ") || "no windows"}, read ${this.ageOf(usage.readAt)}`;
  }

  private ageOf(at: number): string {
    return `${Math.floor((this.clock.now() - at) / A_MINUTE)}m ago`;
  }

  private errorLines(): string[] {
    return [["usage", this.readings.usageError()] as const, ["context", this.readings.contextError()] as const].flatMap(
      ([what, error]) => (error ? [`last ${what} error: ${error.message}, ${this.ageOf(error.at)}`] : []),
    );
  }
}
