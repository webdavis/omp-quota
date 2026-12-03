import { expect, test } from "bun:test";
import { ProcessPane } from "../../../src/status/process-pane.ts";
import { A_WIDE_PANE } from "../../helpers/pane-widths.ts";

test("gives the terminal's width", () => {
  const sut = new ProcessPane({ columns: 132 });

  expect(sut.columns()).toBe(132);
});

test("gives a wide pane's width when the terminal reports none", () => {
  const sut = new ProcessPane({});

  expect(sut.columns()).toBe(A_WIDE_PANE);
});
