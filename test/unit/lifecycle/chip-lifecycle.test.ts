import { expect, test } from "bun:test";
import { ChipLifecycle } from "../../../src/lifecycle/chip-lifecycle.ts";
import { ClockStub } from "../../helpers/clock-stub.ts";
import { OmpEventsSpy } from "../../helpers/omp-events-spy.ts";
import { RecorderSpy, RefresherSpy } from "../../helpers/recorder-spy.ts";
import { StatusSurfaceSpy } from "../../helpers/status-surface-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

const AN_UPDATE = ["sampleContext", "refresh", "sampleUsage", "refresh"];

test("init does not message its collaborators", () => {
  const { recorder, warnings } = makeSUT();

  expect([recorder.messages, warnings.messages]).toEqual([[], []]);
});

test("a turn samples the context and refreshes, then refreshes again once usage is read", async () => {
  const { omp, recorder } = makeSUT();

  await omp.emit("turn_end");

  expect(recorder.messages).toEqual(AN_UPDATE);
});

test("does not refresh again when no usage read was due", async () => {
  const { omp, recorder } = makeSUT();
  recorder.usageReadIsDue = false;

  await omp.emit("turn_end");

  expect(recorder.messages).toEqual(["sampleContext", "refresh", "sampleUsage"]);
});

test("a subagent's copy does nothing", async () => {
  const { omp, recorder } = makeSUT();
  omp.agentKind = "sub";

  await omp.emit("session_start");
  await omp.emit("turn_end");

  expect([recorder.messages, omp.intervals]).toEqual([[], []]);
});

test("a copy without a UI does nothing", async () => {
  const { omp, recorder } = makeSUT();
  omp.hasUI = false;

  await omp.emit("session_start");

  expect([recorder.messages, omp.intervals]).toEqual([[], []]);
});

test("the session start warns each settings notice, updates and starts one tick for the process", async () => {
  const { omp, recorder, warnings } = makeSUT(["a notice"]);

  await omp.emit("session_start");
  await omp.emit("session_start");

  expect([warnings.messages, recorder.messages, omp.intervals]).toEqual([
    [{ warn: "a notice" }, { warn: "a notice" }],
    [...AN_UPDATE, ...AN_UPDATE],
    [5_000],
  ]);
});

test("a session that starts after a shutdown starts a new tick", async () => {
  const { omp } = makeSUT();
  await omp.emit("session_start");
  await omp.emit("session_shutdown");

  await omp.emit("session_start");

  expect(omp.intervals).toEqual([5_000, 5_000]);
});

test("each tick updates the chip", async () => {
  const { omp, recorder } = makeSUT();
  await omp.emit("session_start");
  recorder.messages.length = 0;

  await omp.tick();

  expect(recorder.messages).toEqual(AN_UPDATE);
});

test("an approval opens a wait from its request until it is answered", async () => {
  const { omp, recorder, clock } = makeSUT();
  clock.time = 7;

  await omp.emit("tool_approval_requested", { toolCallId: "call-1" });
  await omp.emit("tool_approval_resolved", { toolCallId: "call-1" });

  expect(recorder.messages).toEqual([
    { openWait: ["call-1", { kind: "approval", since: 7 }] },
    "refresh",
    { closeWait: "call-1" },
    "refresh",
  ]);
});

test("answering one approval leaves another open", async () => {
  const { omp, recorder } = makeSUT();
  await omp.emit("tool_approval_requested", { toolCallId: "call-1" });
  await omp.emit("tool_approval_requested", { toolCallId: "call-2" });

  await omp.emit("tool_approval_resolved", { toolCallId: "call-1" });

  expect(recorder.messages.filter((message) => typeof message === "object")).toEqual([
    { openWait: ["call-1", { kind: "approval", since: 0 }] },
    { openWait: ["call-2", { kind: "approval", since: 0 }] },
    { closeWait: "call-1" },
  ]);
});

test("a plan review opens a wait from its request until it is answered", async () => {
  const { omp, recorder, clock } = makeSUT();
  clock.time = 7;

  await omp.emit("plan_review_requested", { reviewId: "review-1" });
  await omp.emit("plan_review_resolved", { reviewId: "review-1" });

  expect(recorder.messages).toEqual([
    { openWait: ["review-1", { kind: "plan review", since: 7 }] },
    "refresh",
    { closeWait: "review-1" },
    "refresh",
  ]);
});

test("a retry opens a wait with its attempt and limit until it ends", async () => {
  const { omp, recorder } = makeSUT();

  await omp.emit("auto_retry_start", { attempt: 2, maxAttempts: 5 });
  await omp.emit("auto_retry_end");

  expect(recorder.messages).toEqual([
    { openWait: ["retry", { kind: "retry", attempt: 2, maxAttempts: 5 }] },
    "refresh",
    { closeWait: "retry" },
    "refresh",
  ]);
});

test("a view change follows the agent on screen and updates", async () => {
  const { omp, recorder } = makeSUT();

  await omp.emit("agent_view_changed", { agentId: "0-Explore" });

  expect(recorder.messages).toEqual([{ view: "0-Explore" }, ...AN_UPDATE]);
});

function makeSUT(notices: string[] = []) {
  const omp = new OmpEventsSpy();
  const recorder = new RecorderSpy();
  const refresher = new RefresherSpy(recorder.messages);
  const warnings = new StatusSurfaceSpy();
  const clock = new ClockStub();
  const sut = new ChipLifecycle(recorder, refresher, warnings, notices, clock);
  sut.attach(omp as never);
  for (const [instance, name] of [
    [sut, "ChipLifecycle"],
    [omp, "OmpEventsSpy"],
    [recorder, "RecorderSpy"],
    [refresher, "RefresherSpy"],
    [warnings, "StatusSurfaceSpy"],
    [clock, "ClockStub"],
  ] as const)
    trackForMemoryLeaks(instance, name);
  return { omp, recorder, warnings, clock };
}
