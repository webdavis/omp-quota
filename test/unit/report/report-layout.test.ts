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
