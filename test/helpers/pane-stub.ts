import type { Pane } from "../../src/status/pane.ts";

export class PaneStub implements Pane {
  width = 160;

  columns(): number {
    return this.width;
  }
}
