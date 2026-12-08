import { expect, test } from "bun:test";
import { replyMarkdownOf } from "../../../../src/report/buttons/reply-markdown.ts";
import type { ReportPiece } from "../../../../src/report/report-piece.ts";

const NO_BREAK_SPACE = "\u00a0";
const AS_TYPED = (piece: ReportPiece) => piece.text;

test("keeps the report's columns and lines, which Markdown would otherwise collapse", () => {
  const { markdown } = replyMarkdownOf([[{ text: "a:   " }, { text: "1" }], [], [{ text: "b:   2" }]], AS_TYPED);

  expect(markdown).toBe([`a:${NO_BREAK_SPACE.repeat(3)}1`, "", `b:${NO_BREAK_SPACE.repeat(3)}2`].join("  \n"));
});
