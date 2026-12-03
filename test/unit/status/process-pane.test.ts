import { expect, test } from "bun:test";
import { ProcessPane } from "../../../src/status/process-pane.ts";

test("gives the terminal's width", () => {
  const sut = new ProcessPane({ columns: 132 });

  expect(sut.columns()).toBe(132);
});
