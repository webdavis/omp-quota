import { expect, test } from "bun:test";
import { replyMarkdownOf } from "../../../../src/report/buttons/reply-markdown.ts";
import type { ReportPiece } from "../../../../src/report/report-piece.ts";

const NO_BREAK_SPACE = "\u00a0";
const AS_TYPED = (piece: ReportPiece) => piece.text;

test("keeps the report's columns and lines, which Markdown would otherwise collapse", () => {
  const { markdown } = replyMarkdownOf([[{ text: "a:   " }, { text: "1" }], [], [{ text: "b:   2" }]], AS_TYPED);

  expect(markdown).toBe([`a:${NO_BREAK_SPACE.repeat(3)}1`, "", `b:${NO_BREAK_SPACE.repeat(3)}2`].join("  \n"));
});

test("makes each button a link that names it by its place, and lists the buttons in that order", () => {
  const { markdown, buttons } = replyMarkdownOf(
    [
      [{ text: "claude:", button: { opens: "https://example.com/usage" } }, { text: "Max 20x, " }],
      [{ text: "owner@example.com", button: { copies: "owner@example.com" } }],
    ],
    AS_TYPED,
  );

  expect({ markdown, buttons }).toEqual({
    markdown: `[claude:](omp-quota:open/0)Max${NO_BREAK_SPACE}20x,${NO_BREAK_SPACE}  \n[owner@example.com](omp-quota:copy/1)`,
    buttons: [{ opens: "https://example.com/usage" }, { copies: "owner@example.com" }],
  });
});

test("shows Markdown marks in the report's text as typed", () => {
  const { markdown } = replyMarkdownOf([[{ text: "first_last*[x]`<y>\\" }]], AS_TYPED);

  expect(markdown).toBe("first\\_last\\*\\[x\\]\\`\\<y>\\\\");
});
