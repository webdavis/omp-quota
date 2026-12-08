import type { Clock } from "../readings/clock.ts";
import type { ContextReader } from "../readings/context-reader.ts";
import type { ContextReading } from "../readings/reading.ts";
import { type ModelPrices, priceCardInForce } from "./price-card-in-force.ts";

export interface ContextModel {
  contextWindow: number | null;
  cost?: ModelPrices;
}

export interface ContextSource {
  model: ContextModel | undefined;
  getContextUsage(): { tokens: number; percent: number; contextWindow: number } | undefined;
}

export interface OmpContext {
  main: () => ContextSource;
  agent: (agentId: string) => ContextSource | undefined;
  ceilingPercentOf: (model: ContextModel) => number | null;
}

export class OmpContextReader implements ContextReader {
  constructor(
    private readonly omp: OmpContext,
    private readonly clock: Clock,
  ) {}

  read(agentId: string | undefined): ContextReading | undefined {
    const source = agentId === undefined ? this.omp.main() : this.omp.agent(agentId);
    const usage = source?.getContextUsage();
    if (!source?.model || !usage) return undefined;
    const longContext = source.model.cost && priceCardInForce(source.model.cost, this.clock.now()).longContext;
    return {
      tokens: usage.tokens,
      windowTokens: usage.contextWindow,
      percentOfWindow: usage.percent,
      ceilingPercentOfWindow: this.ceilingOf(source.model),
      ...(longContext?.inputThreshold === undefined
        ? {}
        : {
            longContext: {
              inputThreshold: longContext.inputThreshold,
              inclusive: longContext.inputThresholdInclusive === true,
            },
          }),
    };
  }

  private ceilingOf(model: ContextModel): number | "off" | "unreadable" {
    try {
      return this.omp.ceilingPercentOf(model) ?? "off";
    } catch {
      return "unreadable";
    }
  }
}
