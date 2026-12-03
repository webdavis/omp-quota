import type { Pane } from "./pane.ts";

export class ProcessPane implements Pane {
  constructor(private readonly output: { columns?: number }) {}

  columns(): number {
    return this.output.columns ?? 0;
  }
}
