import type { ContextModel, ContextSource, OmpContext } from "../../src/context/omp-context-reader.ts";

export const A_MODEL: ContextModel = { contextWindow: 1_000_000 };

export function aSource(tokens: number, model: ContextModel | undefined = A_MODEL): ContextSource {
  return {
    model,
    getContextUsage: () => ({ tokens, contextWindow: 1_000_000, percent: tokens / 10_000 }),
  };
}

export class OmpContextStub implements OmpContext {
  mainSource: ContextSource = aSource(170_000);
  agents = new Map<string, ContextSource>();
  ceiling: () => number | null = () => 50;

  main = () => this.mainSource;
  agent = (agentId: string) => this.agents.get(agentId);
  ceilingPercentOf = () => this.ceiling();
}
