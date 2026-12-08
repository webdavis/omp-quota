import type { ContextModel } from "./omp-context-reader.ts";

type BoundariesOf<Settings> = (
  settings: Settings,
  contextWindow: number,
  model: never,
) => { thresholdPercent: number } | null | undefined;

export class OmpCompactionCeiling<Settings> {
  constructor(
    private readonly boundariesOf: BoundariesOf<Settings>,
    private readonly settings: Settings,
  ) {}

  readonly percentOf = (model: ContextModel): number | null =>
    this.boundariesOf(this.settings, model.contextWindow ?? 0, model as never)?.thresholdPercent ?? null;
}
