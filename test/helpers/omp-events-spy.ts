type Handler = (event: never, ctx: never) => unknown;

export class OmpEventsSpy {
  agentKind: "main" | "sub" = "main";
  hasUI = true;
  intervals: number[] = [];
  private readonly handlers = new Map<string, Handler>();
  private readonly pending: (() => unknown)[] = [];
  private readonly ticks: (() => unknown)[] = [];

  on = (event: string, handler: Handler): void => {
    this.handlers.set(event, handler);
  };

  async emit(event: string, payload: object = {}): Promise<void> {
    await this.handlers.get(event)?.({ type: event, ...payload } as never, this.context() as never);
    await this.settle();
  }

  async tick(): Promise<void> {
    for (const run of this.ticks) run();
    await this.settle();
  }

  private async settle(): Promise<void> {
    while (this.pending.length > 0) await this.pending.shift()!();
  }

  private context() {
    return {
      hasUI: this.hasUI,
      agent: { kind: this.agentKind, id: "Main", name: "main" },
      setTimeout: (run: () => unknown) => {
        this.pending.push(run);
      },
      setInterval: (run: () => unknown, milliseconds: number) => {
        this.intervals.push(milliseconds);
        this.ticks.push(run);
      },
    };
  }
}
