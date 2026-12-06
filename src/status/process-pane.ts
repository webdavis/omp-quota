import type { Pane } from "./pane.ts";

const AN_UNREPORTED_WIDTH_SHOWS_EVERYTHING = 160;

export class ProcessPane implements Pane {
  constructor(private readonly output: { columns?: number }) {}

  columns(): number {
    return this.output.columns ?? AN_UNREPORTED_WIDTH_SHOWS_EVERYTHING;
  }
}
