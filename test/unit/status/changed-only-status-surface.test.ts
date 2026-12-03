import { expect, test } from "bun:test";
import { ChangedOnlyStatusSurface } from "../../../src/status/changed-only-status-surface.ts";
import { StatusSurfaceSpy } from "../../helpers/status-surface-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("shows new pieces", () => {
  const { sut, inner } = makeSUT();

  sut.show([{ text: "ctx 34%" }]);

  expect(inner.messages).toEqual([{ show: [{ text: "ctx 34%" }] }]);
});

test("holds back pieces it already shows", () => {
  const { sut, inner } = makeSUT();
  sut.show([{ text: "ctx 34%" }]);

  sut.show([{ text: "ctx 34%" }]);

  expect(inner.messages).toEqual([{ show: [{ text: "ctx 34%" }] }]);
});

test("clears only once, and shows again after a clear", () => {
  const { sut, inner } = makeSUT();
  sut.show([{ text: "ctx 34%" }]);

  sut.clear();
  sut.clear();
  sut.show([{ text: "ctx 34%" }]);

  expect(inner.messages).toEqual([{ show: [{ text: "ctx 34%" }] }, "clear", { show: [{ text: "ctx 34%" }] }]);
});

test("shows a repeated warning once", () => {
  const { sut, inner } = makeSUT();

  sut.warn("omp-quota: couldn't read usage: offline");
  sut.warn("omp-quota: couldn't read usage: offline");

  expect(inner.messages).toEqual([{ warn: "omp-quota: couldn't read usage: offline" }]);
});

function makeSUT() {
  const inner = new StatusSurfaceSpy();
  const sut = new ChangedOnlyStatusSurface(inner);
  trackForMemoryLeaks(sut, "ChangedOnlyStatusSurface");
  trackForMemoryLeaks(inner, "StatusSurfaceSpy");
  return { sut, inner };
}
