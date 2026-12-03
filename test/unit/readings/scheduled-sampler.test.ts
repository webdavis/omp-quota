import { expect, test } from "bun:test";
import { ScheduledSampler } from "../../../src/readings/scheduled-sampler.ts";
import { aContext, aLongWindow } from "../../helpers/a-snapshot.ts";
import { ClockStub } from "../../helpers/clock-stub.ts";
import { ContextReaderSpy } from "../../helpers/context-reader-spy.ts";
import { RecorderSpy } from "../../helpers/recorder-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { UsageReaderSpy } from "../../helpers/usage-reader-spy.ts";
import { THE_USAGE_INTERVAL } from "../../helpers/usage-times.ts";

test("init does not message its collaborators", () => {
  const { contextReader, usageReader, store } = makeSUT();

  expect([contextReader.messages, usageReader.messages, store.messages]).toEqual([[], [], []]);
});

test("records the context of the agent on screen", () => {
  const { sut, contextReader, store } = makeSUT();
  store.viewed = "0-Explore";
  contextReader.reading = aContext();

  sut.sampleContext();

  expect([contextReader.messages, store.messages]).toEqual([[{ read: "0-Explore" }], [{ recordContext: aContext() }]]);
});

test("reads usage when a read is due", async () => {
  const { sut, usageReader } = makeSUT();

  await sut.sampleUsage();

  expect(usageReader.messages).toEqual(["read"]);
});

test("does not read usage again before the interval has passed", async () => {
  const { sut, usageReader, clock } = makeSUT();
  await sut.sampleUsage();
  clock.time = THE_USAGE_INTERVAL - 1;

  const read = await sut.sampleUsage();

  expect([read, usageReader.messages]).toEqual([false, ["read"]]);
});

test("records a usage reading with the time its read began", async () => {
  const { sut, usageReader, store, clock } = makeSUT();
  usageReader.windows = [aLongWindow()];
  clock.time = 5;

  await sut.sampleUsage();

  expect(store.messages).toEqual([{ recordUsage: { readAt: 5, windows: [aLongWindow()] } }]);
});

test("records a failed usage read with its time", async () => {
  const { sut, usageReader, store, clock } = makeSUT();
  usageReader.failure = new Error("offline");
  clock.time = 5;

  await sut.sampleUsage();

  expect(store.messages).toEqual([{ recordUsageError: { message: "offline", at: 5 } }]);
});

function makeSUT() {
  const contextReader = new ContextReaderSpy();
  const usageReader = new UsageReaderSpy();
  const store = new RecorderSpy();
  const clock = new ClockStub();
  const sut = new ScheduledSampler(contextReader, usageReader, store, clock);
  for (const [instance, name] of [
    [sut, "ScheduledSampler"],
    [contextReader, "ContextReaderSpy"],
    [usageReader, "UsageReaderSpy"],
    [store, "RecorderSpy"],
    [clock, "ClockStub"],
  ] as const)
    trackForMemoryLeaks(instance, name);
  return { sut, contextReader, usageReader, store, clock };
}
