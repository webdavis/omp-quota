import { expect, test } from "bun:test";
import { ReportLinks } from "../../../../src/report/buttons/report-links.ts";
import type { ReportPiece } from "../../../../src/report/report-piece.ts";

const NO_BREAK_SPACE = "\u00a0";
const AS_TYPED = (piece: ReportPiece) => piece.text;

test("keeps the report's columns and lines, which Markdown would otherwise collapse", () => {
  const markdown = new ReportLinks().markdownOf(
    [[{ text: "a:   " }, { text: "1" }], [], [{ text: "b:   2" }]],
    AS_TYPED,
  );

  expect(markdown).toBe([`a:${NO_BREAK_SPACE.repeat(3)}1`, "", `b:${NO_BREAK_SPACE.repeat(3)}2`].join("  \n"));
});

test("makes each button a link named by its place, and reads that link back as the button", () => {
  const sut = new ReportLinks();

  const markdown = sut.markdownOf(
    [
      [{ text: "claude:", button: { opens: "https://example.com/usage" } }, { text: "Max 20x, " }],
      [{ text: "owner@example.com", button: { copies: "owner@example.com" } }],
    ],
    AS_TYPED,
  );

  expect(markdown).toBe(
    `[claude:](omp-quota:open/0)Max${NO_BREAK_SPACE}20x,${NO_BREAK_SPACE}  \n[owner@example.com](omp-quota:copy/1)`,
  );
  expect([sut.buttonOf("omp-quota:open/0"), sut.buttonOf("omp-quota:copy/1")]).toEqual([
    { opens: "https://example.com/usage" },
    { copies: "owner@example.com" },
  ]);
});

test("shows Markdown marks in the report's text as typed", () => {
  const markdown = new ReportLinks().markdownOf([[{ text: "first_last*[x]`<y>\\" }]], AS_TYPED);

  expect(markdown).toBe("first\\_last\\*\\[x\\]\\`\\<y>\\\\");
});
