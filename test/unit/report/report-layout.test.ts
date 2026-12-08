import { expect, test } from "bun:test";
import { linesOf } from "../../../src/report/report-layout.ts";
import { textOfLines } from "../../helpers/report-rows.ts";

test("starts every value in one column, three spaces after the longest key", () => {
  const lines = linesOf([
    [
      { key: "a", value: [{ text: "1" }] },
      { key: "long-key", value: [{ text: "2" }] },
    ],
  ]);

  expect(textOfLines(lines)).toEqual(["a:          1", "long-key:   2"]);
});

test("indents a row with no key to the value column", () => {
  const lines = linesOf([
    [
      { key: "key", value: [{ text: "1" }] },
      { key: "", value: [{ text: "2" }] },
    ],
  ]);

  expect(textOfLines(lines)).toEqual(["key:   1", "       2"]);
});

test("puts a blank line between groups", () => {
  const lines = linesOf([[{ key: "a", value: [{ text: "1" }] }], [{ key: "b", value: [{ text: "2" }] }]]);

  expect(textOfLines(lines)).toEqual(["a:   1", "", "b:   2"]);
});

test("leaves out a group with no rows, and its blank line", () => {
  const lines = linesOf([[{ key: "a", value: [{ text: "1" }] }], [], [{ key: "b", value: [{ text: "2" }] }]]);

  expect(textOfLines(lines)).toEqual(["a:   1", "", "b:   2"]);
});

test("makes the key of a row that opens a page into a button, and leaves the padding after it plain", () => {
  const lines = linesOf([[{ key: "claude", value: [{ text: "Max 20x" }], opens: "https://example.com/usage" }]]);

  expect(lines[0]?.slice(0, 2)).toEqual([
    { text: "claude:", button: { opens: "https://example.com/usage" } },
    { text: "   " },
  ]);
});
