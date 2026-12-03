import { expect, test } from "bun:test";
import { ReadingsStore } from "../../../src/readings/readings-store.ts";
import { aContext, aLongWindow, aUsage } from "../../helpers/a-snapshot.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("holds no context, no usage and no waits when new", () => {
  const sut = makeSUT();

  expect([sut.context(), sut.usage(), sut.waits()]).toEqual([undefined, undefined, []]);
});

function makeSUT() {
  const sut = new ReadingsStore();
  trackForMemoryLeaks(sut, "ReadingsStore");
  return sut;
}
