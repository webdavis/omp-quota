import { expect, test } from "bun:test";
import { linesOf } from "../../../src/report/report-layout.ts";
import type { StatusPiece } from "../../../src/status/status-piece.ts";

const textsOf = (lines: StatusPiece[][]) => lines.map((line) => line.map(({ text }) => text).join(""));

test("starts every value in one column, three spaces after the longest key", () => {
  const lines = linesOf([
    [
      { key: "a", value: [{ text: "1" }] },
      { key: "long-key", value: [{ text: "2" }] },
    ],
  ]);

  expect(textsOf(lines)).toEqual(["a:          1", "long-key:   2"]);
});

test("indents a row with no key to the value column", () => {
  const lines = linesOf([
    [
      { key: "key", value: [{ text: "1" }] },
      { key: "", value: [{ text: "2" }] },
    ],
  ]);

  expect(textsOf(lines)).toEqual(["key:   1", "       2"]);
});

test("puts a blank line between groups", () => {
  const lines = linesOf([[{ key: "a", value: [{ text: "1" }] }], [{ key: "b", value: [{ text: "2" }] }]]);

  expect(textsOf(lines)).toEqual(["a:   1", "", "b:   2"]);
});

test("leaves out a group with no rows, and its blank line", () => {
  const lines = linesOf([[{ key: "a", value: [{ text: "1" }] }], [], [{ key: "b", value: [{ text: "2" }] }]]);

  expect(textsOf(lines)).toEqual(["a:   1", "", "b:   2"]);
});
