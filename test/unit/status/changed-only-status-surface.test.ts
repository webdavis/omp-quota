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

function makeSUT() {
  const inner = new StatusSurfaceSpy();
  const sut = new ChangedOnlyStatusSurface(inner);
  trackForMemoryLeaks(sut, "ChangedOnlyStatusSurface");
  trackForMemoryLeaks(inner, "StatusSurfaceSpy");
  return { sut, inner };
}
