import { expect, test } from "bun:test";
import { quotaWith } from "../../src/quota.ts";
import { type ResolvedSettings, resolvedSettingsOf } from "../../src/settings/resolved-settings.ts";
import { OmpSpy } from "../helpers/omp-spy.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";
import { RoomSpy } from "../helpers/room-spy.ts";
import { ButtonActionsSpy } from "../helpers/button-actions-spy.ts";
import { aReport } from "../helpers/omp-usage-spy.ts";

test("shows the context share after a turn", async () => {
  const { omp } = makeSUT();

  await omp.emit("turn_end");

  expect(omp.statuses).toEqual(["ctx 34%"]);
});

test("shows the chip and refreshes it every five seconds once the session starts", async () => {
  const { omp } = makeSUT();

  await omp.emit("session_start");

  expect([omp.statuses, omp.intervals]).toEqual([["ctx 34%"], [5_000]]);
});

test("a subagent's copy sets no status and starts no timer", async () => {
  const { omp } = makeSUT();
  omp.agentKind = "sub";

  await omp.emit("session_start");
  await omp.emit("turn_end");

  expect([omp.statuses, omp.intervals]).toEqual([[], []]);
});

test("shows a settings notice when the session starts, and starts one timer for the whole process", async () => {
  const { omp } = makeSUT({ notices: ["omp-quota: warnAt must be a number from 0 to 100, so 70 is used."] });

  await omp.emit("session_start");
  await omp.emit("session_start");

  expect([omp.notifications, omp.intervals]).toEqual([
    ["omp-quota: warnAt must be a number from 0 to 100, so 70 is used."],
    [5_000],
  ]);
});

test("adds usage to the chip once its read lands", async () => {
  const { omp } = makeSUT();
  omp.reports = [aReport()];

  await omp.emit("turn_end");

  expect(omp.statuses).toEqual(["ctx 34%", "ctx 34% · 7d ██░░░ 45% ↓55%"]);
});

test("shows an approval that waits on the owner until it is answered", async () => {
  const { omp } = makeSUT();

  await omp.emit("turn_end");
  await omp.emit("tool_approval_requested");
  await omp.emit("tool_approval_resolved");

  expect(omp.statuses).toEqual(["ctx 34%", "? 0m · ctx 34%", "ctx 34%"]);
});

test("shows a plan review that waits on the owner", async () => {
  const { omp } = makeSUT();
  await omp.emit("turn_end");

  await omp.emit("plan_review_requested");

  expect(omp.statuses.at(-1)).toBe("? 0m · ctx 34%");
});

test("shows a retry's attempt and limit until it ends", async () => {
  const { omp } = makeSUT();
  await omp.emit("turn_end");

  await omp.emit("auto_retry_start", { attempt: 2, maxAttempts: 5 });
  await omp.emit("auto_retry_end");

  expect(omp.statuses).toEqual(["ctx 34%", "↻ 2/5 · ctx 34%", "ctx 34%"]);
});

test("follows the agent on screen, and shows n/a for one it cannot read", async () => {
  const { omp } = makeSUT();
  await omp.emit("turn_end");

  await omp.emit("agent_view_changed", { agentId: "0-Parked" });

  expect(omp.statuses).toEqual(["ctx 34%", "ctx n/a"]);
});

test("prints the report of what was last read with /quota", async () => {
  const { omp } = makeSUT();
  await omp.emit("turn_end");

  await omp.runCommand("quota");

  expect(omp.notifications[0]).toStartWith("context-used:       170,000 of 1,000,000 tokens (17% of the window)");
});

test("listens for every event the design names", () => {
  const { omp } = makeSUT();

  expect([...omp.events].sort()).toEqual(
    [
      "agent_view_changed",
      "auto_compaction_end",
      "auto_retry_end",
      "auto_retry_start",
      "link_activate",
      "plan_review_requested",
      "plan_review_resolved",
      "session_compact",
      "session_shutdown",
      "session_start",
      "session_switch",
      "tool_approval_requested",
      "tool_approval_resolved",
      "turn_end",
    ].sort(),
  );
});

test("puts /quota under the latest reply, and copies an account's email from its button", async () => {
  const { omp, buttonActions } = makeSUT();
  omp.reports = [aReport({ metadata: { email: "owner@example.com" } })];
  await omp.emit("turn_end");
  omp.drawReply("Done.");

  await omp.runCommand("quota");
  const reply = omp.drawReply("Done.");
  const place = /\[owner@example\.com\]\((omp-quota:copy\/\d+)\)/.exec(reply ?? "")?.[1];
  await omp.emit("link_activate", { url: place });

  expect([omp.linkSchemes, omp.redrawnReplies, omp.notifications]).toEqual([["omp-quota"], [1], []]);
  expect(buttonActions.messages).toEqual([{ copy: "owner@example.com" }]);
});

function makeSUT(settings: Partial<ResolvedSettings> = {}) {
  const omp = new OmpSpy();
  const buttonActions = new ButtonActionsSpy();
  quotaWith(
    omp as never,
    { ...resolvedSettingsOf({}), ...settings },
    { ceilingPercentOf: () => 50, agent: () => undefined, statusLineRoom: new RoomSpy(), buttonActions },
    { columns: 200 },
  );
  trackForMemoryLeaks(omp, "OmpSpy");
  return { omp, buttonActions };
}
