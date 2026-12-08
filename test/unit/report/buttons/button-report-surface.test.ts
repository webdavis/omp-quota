import { expect, test } from "bun:test";
import { ButtonReportSurface } from "../../../../src/report/buttons/button-report-surface.ts";
import type { ReportPiece } from "../../../../src/report/report-piece.ts";
import { ButtonActionsSpy } from "../../../helpers/button-actions-spy.ts";
import { RepliesSpy } from "../../../helpers/replies-spy.ts";
import { ReportSurfaceSpy } from "../../../helpers/report-surface-spy.ts";
import { trackForMemoryLeaks } from "../../../helpers/track-for-memory-leaks.ts";

const A_REPORT: ReportPiece[][] = [
  [
    { text: "claude:", button: { opens: "https://example.com/usage" } },
    { text: "owner@example.com", button: { copies: "owner@example.com" }, tone: "dim" },
  ],
];

test("init does not message its collaborators", () => {
  const { plain, replies, actions } = makeSUT();

  expect([plain.messages, replies.messages, actions.messages]).toEqual([[], [], []]);
});

test("attaches the report under the latest reply, each piece painted, its buttons as links", () => {
  const { sut, replies, plain } = makeSUT();

  sut.print(A_REPORT);

  expect([replies.messages, plain.messages]).toEqual([
    [{ attach: "[claude:](omp-quota:open/0)[<dim>owner@example.com</dim>](omp-quota:copy/1)" }],
    [],
  ]);
});

test("prints the report as a notice when there is no reply to attach it to", () => {
  const { sut, replies, plain } = makeSUT();
  replies.attachment = "nowhere";

  sut.print(A_REPORT);

  expect(plain.messages).toEqual([{ print: A_REPORT }]);
});

test("copies what a copy button in the last report holds, and opens what an open button holds", () => {
  const { sut, actions } = makeSUT();
  sut.print(A_REPORT);

  sut.activate("omp-quota:copy/1");
  sut.activate("omp-quota:open/0");

  expect(actions.messages).toEqual([{ copy: "owner@example.com" }, { open: "https://example.com/usage" }]);
});

test("leaves a link from another extension, or one the last report did not draw, to others", () => {
  const { sut, actions } = makeSUT();
  sut.print(A_REPORT);

  sut.activate("omp-env:copy/0");
  sut.activate("omp-quota:copy/9");

  expect(actions.messages).toEqual([]);
});

test("also prints the report as a notice when later entries follow the reply it is attached to", () => {
  const { sut, replies, plain } = makeSUT();
  replies.attachment = "above later entries";

  sut.print(A_REPORT);

  expect(plain.messages).toEqual([{ print: A_REPORT }]);
});

function makeSUT() {
  const plain = new ReportSurfaceSpy();
  const replies = new RepliesSpy();
  const actions = new ButtonActionsSpy();
  const paint = (piece: ReportPiece) => (piece.tone ? `<${piece.tone}>${piece.text}</${piece.tone}>` : piece.text);
  const sut = new ButtonReportSurface(plain, replies, paint, actions);
  for (const [instance, name] of [
    [sut, "ButtonReportSurface"],
    [plain, "ReportSurfaceSpy"],
    [replies, "RepliesSpy"],
    [actions, "ButtonActionsSpy"],
  ] as const)
    trackForMemoryLeaks(instance, name);
  return { sut, plain, replies, actions };
}
