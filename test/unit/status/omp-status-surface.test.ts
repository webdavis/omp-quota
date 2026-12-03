import { expect, test } from "bun:test";
import { OmpStatusSurface } from "../../../src/status/omp-status-surface.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { UISpy } from "../../helpers/ui-spy.ts";

test("sets the status under the extension's key, with a space between pieces", () => {
  const { sut, ui } = makeSUT();

  sut.show([{ text: "ctx 34%" }, { text: "7d 45%" }]);

  expect(ui.messages).toEqual([{ setStatus: ["omp-quota", "ctx 34% 7d 45%"] }]);
});

test("shows a piece with a tone in that theme colour", () => {
  const { sut, ui } = makeSUT();

  sut.show([{ text: "ctx 95%!", tone: "error" }]);

  expect(ui.messages).toEqual([{ setStatus: ["omp-quota", "<error>ctx 95%!</error>"] }]);
});

test("clears the status", () => {
  const { sut, ui } = makeSUT();

  sut.clear();

  expect(ui.messages).toEqual([{ setStatus: ["omp-quota", undefined] }]);
});

test("shows a warning", () => {
  const { sut, ui } = makeSUT();

  sut.warn("omp-quota: couldn't read usage: offline");

  expect(ui.messages).toEqual([{ notify: ["omp-quota: couldn't read usage: offline", "warning"] }]);
});

function makeSUT() {
  const ui = new UISpy();
  const sut = new OmpStatusSurface(() => ui);
  trackForMemoryLeaks(sut, "OmpStatusSurface");
  trackForMemoryLeaks(ui, "UISpy");
  return { sut, ui };
}
