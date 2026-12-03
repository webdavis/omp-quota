import type { Clock } from "../readings/clock.ts";
import type { Readings } from "../readings/readings.ts";

export class QuotaCommand {
  constructor(
    private readonly readings: Readings,
    private readonly clock: Clock,
  ) {}

  text(): string {
    return [this.contextLine(), this.usageLine()].join("\n");
  }

  private contextLine(): string {
    const context = this.readings.context();
    if (!context) return "context: not read yet";
    const ceiling: string =
      typeof context.ceilingPercentOfWindow === "number"
        ? `compaction at ${context.ceilingPercentOfWindow}%`
        : `compaction ceiling ${context.ceilingPercentOfWindow}`;
    return `context: ${context.tokens} tokens, ${context.percentOfWindow}% of the window, ${ceiling}`;
  }

  private usageLine(): string {
    const usage = this.readings.usage();
    if (!usage) return "usage: not read yet";
    return "usage: ";
  }
}
