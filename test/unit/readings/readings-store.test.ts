import { expect, test } from "bun:test";
import { ReadingsStore } from "../../../src/readings/readings-store.ts";
import { aContext, aLongWindow, aUsage } from "../../helpers/a-snapshot.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("holds no context, no usage and no waits when new", () => {
  const sut = makeSUT();

  expect([sut.context(), sut.usage(), sut.waits()]).toEqual([undefined, undefined, []]);
});

test("gives the context reading it recorded", () => {
  const sut = makeSUT();

  sut.recordContext(aContext());

  expect(sut.context()).toEqual(aContext());
});

test("gives the usage reading it recorded, with its time", () => {
  const sut = makeSUT();

  sut.recordUsage(aUsage([aLongWindow()], 42));

  expect(sut.usage()).toEqual(aUsage([aLongWindow()], 42));
});

test("gives a wait it opened, with the time it began", () => {
  const sut = makeSUT();

  sut.openWait("approval", { kind: "approval", since: 7 });

  expect(sut.waits()).toEqual([{ kind: "approval", since: 7 }]);
});

test("forgets a closed wait", () => {
  const sut = makeSUT();

  sut.openWait("approval", { kind: "approval", since: 7 });

  sut.closeWait("approval");

  expect(sut.waits()).toEqual([]);
});

test("keeps a usage error beside the last good reading", () => {
  const sut = makeSUT();

  sut.recordUsage(aUsage([aLongWindow()], 42));

  sut.recordUsageError({ message: "offline", at: 60 });

  expect([sut.usage(), sut.usageError()]).toEqual([aUsage([aLongWindow()], 42), { message: "offline", at: 60 }]);
});

test("names the agent on screen and forgets the last one's context", () => {
  const sut = makeSUT();

  sut.recordContext(aContext());

  sut.view("0-Explore");

  expect([sut.viewedAgent(), sut.context()]).toEqual(["0-Explore", undefined]);
});

function makeSUT() {
  const sut = new ReadingsStore();
  trackForMemoryLeaks(sut, "ReadingsStore");
  return sut;
}
