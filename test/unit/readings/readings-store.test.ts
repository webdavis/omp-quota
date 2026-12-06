import { expect, test } from "bun:test";
import { ReadingsStore } from "../../../src/readings/readings-store.ts";
import { aContext, aLongWindow, aUsage } from "../../helpers/a-snapshot.ts";
import { ClockStub } from "../../helpers/clock-stub.ts";
import { ContextReaderSpy } from "../../helpers/context-reader-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { UsageReaderSpy } from "../../helpers/usage-reader-spy.ts";
import { THE_USAGE_INTERVAL } from "../../helpers/usage-times.ts";

test("holds nothing and reads nothing when new", () => {
  const { sut, contextReader, usageReader } = makeSUT();

  expect([
    sut.context(),
    sut.usage(),
    sut.usageError(),
    sut.waits(),
    contextReader.messages,
    usageReader.messages,
  ]).toEqual([undefined, undefined, undefined, [], [], []]);
});

test("gives the context it sampled for the main agent", () => {
  const { sut, contextReader } = makeSUT();
  contextReader.reading = aContext();

  sut.sampleContext();

  expect([sut.context(), contextReader.messages]).toEqual([aContext(), [{ read: undefined }]]);
});

test("forgets the last agent's context when the view changes", () => {
  const { sut, contextReader } = makeSUT();
  contextReader.reading = aContext();
  sut.sampleContext();

  sut.view("0-Explore");

  expect(sut.context()).toBeUndefined();
});

test("samples the context of the agent on screen", () => {
  const { sut, contextReader } = makeSUT();
  sut.view("0-Explore");

  sut.sampleContext();

  expect(contextReader.messages).toEqual([{ read: "0-Explore" }]);
});

test("gives the usage it sampled, with the time its read began", async () => {
  const { sut, usageReader, clock } = makeSUT();
  usageReader.windows = [aLongWindow()];
  clock.time = 42;

  const read = await sut.sampleUsage();

  expect([read, sut.usage()]).toEqual([true, aUsage([aLongWindow()], 42)]);
});

test("does not read usage again before the interval has passed", async () => {
  const { sut, usageReader, clock } = makeSUT();
  await sut.sampleUsage();
  clock.time = THE_USAGE_INTERVAL - 1;

  const read = await sut.sampleUsage();

  expect([read, usageReader.messages]).toEqual([false, ["read"]]);
});

test("reads usage again once the interval has passed", async () => {
  const { sut, usageReader, clock } = makeSUT();
  await sut.sampleUsage();
  clock.time = THE_USAGE_INTERVAL;

  const read = await sut.sampleUsage();

  expect([read, usageReader.messages]).toEqual([true, ["read", "read"]]);
});

test("keeps a usage error beside the last good reading", async () => {
  const { sut, usageReader, clock } = makeSUT();
  usageReader.windows = [aLongWindow()];
  await sut.sampleUsage();
  usageReader.failure = new Error("offline");
  clock.time = THE_USAGE_INTERVAL;

  await sut.sampleUsage();

  expect([sut.usage(), sut.usageError()]).toEqual([
    aUsage([aLongWindow()], 0),
    { message: "offline", at: THE_USAGE_INTERVAL },
  ]);
});

test("gives a wait it opened until it is closed", () => {
  const { sut } = makeSUT();

  sut.openWait("approval", { kind: "approval", since: 7 });
  const open = sut.waits();
  sut.closeWait("approval");

  expect([open, sut.waits()]).toEqual([[{ kind: "approval", since: 7 }], []]);
});

function makeSUT() {
  const contextReader = new ContextReaderSpy();
  const usageReader = new UsageReaderSpy();
  const clock = new ClockStub();
  const sut = new ReadingsStore(contextReader, usageReader, clock);
  for (const [instance, name] of [
    [sut, "ReadingsStore"],
    [contextReader, "ContextReaderSpy"],
    [usageReader, "UsageReaderSpy"],
    [clock, "ClockStub"],
  ] as const)
    trackForMemoryLeaks(instance, name);
  return { sut, contextReader, usageReader, clock };
}
