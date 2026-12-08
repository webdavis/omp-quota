import { expect, test } from "bun:test";
import { UsageStatusPart } from "../../../src/usage/usage-status-part.ts";
import { aLongWindow, anAccount, aShortWindow, aSnapshot, aUsage } from "../../helpers/a-snapshot.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { A_DAY, AN_HOUR, THE_STALE_AGE } from "../../helpers/usage-times.ts";

test("says nothing with no usage reading", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot())).toEqual([]);
});

test("shows a long window past its show point as its id and percent", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot({ usage: aUsage([aLongWindow({ usedFraction: 0.45 })]) }))).toEqual([
    { text: "7d ██░░░ 45%", tone: "success" },
  ]);
});

test("hides a long window under its show point", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot({ usage: aUsage([aLongWindow({ usedFraction: 0.29 })]) }))).toEqual([]);
});

test("holds a short window to the short show point", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot({ usage: aUsage([aShortWindow({ usedFraction: 0.45 })]) }))).toEqual([]);
});

test("labels a window that has a tier with the tier's name", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot({ usage: aUsage([aLongWindow({ tier: "fable", usedFraction: 0.62 })]) }))).toEqual([
    { text: "Fable ███░░ 62%", tone: "success" },
  ]);
});

test("cuts a tier's name to its first letter on a pane too narrow for names", () => {
  const sut = makeSUT();

  expect(
    sut.render(
      aSnapshot({
        tier: "short names",
        usage: aUsage([aLongWindow({ tier: "fable", usedFraction: 0.62 })]),
      }),
    ),
  ).toEqual([{ text: "F 62%", tone: "success" }]);
});

test("shows one countdown after windows that share a reset", () => {
  const sut = makeSUT();

  expect(
    sut.render(
      aSnapshot({
        usage: aUsage([
          aLongWindow({ resetsAt: 3 * A_DAY }),
          aLongWindow({ tier: "fable", usedFraction: 0.62, resetsAt: 3 * A_DAY }),
        ]),
      }),
    ),
  ).toEqual([
    { text: "7d ██░░░ 45%", tone: "success" },
    { text: "↓12%", tone: "dim" },
    { text: "·", tone: "dim" },
    { text: "Fable ███░░ 62%", tone: "success" },
    { text: "\uf1da 3d", tone: "dim" },
  ]);
});

test("shows each countdown for windows with different resets", () => {
  const sut = makeSUT();

  expect(
    sut.render(
      aSnapshot({ usage: aUsage([aShortWindow({ resetsAt: 2 * AN_HOUR }), aLongWindow({ resetsAt: 3 * A_DAY })]) }),
    ),
  ).toEqual([
    { text: "5h ███░░ 60%", tone: "success" },
    { text: "\uf1da 2h", tone: "dim" },
    { text: "·", tone: "dim" },
    { text: "7d ██░░░ 45%", tone: "success" },
    { text: "↓12%", tone: "dim" },
    { text: "\uf1da 3d", tone: "dim" },
  ]);
});

test("drops the countdown on a pane too narrow for it", () => {
  const sut = makeSUT();

  expect(
    sut.render(aSnapshot({ tier: "no countdown", usage: aUsage([aLongWindow({ resetsAt: 3 * A_DAY })]) })),
  ).toEqual([{ text: "7d 45%", tone: "success" }]);
});

test("says nothing on a pane too narrow for usage", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot({ tier: "no usage", usage: aUsage([aLongWindow()]) }))).toEqual([]);
});

test("keeps the two windows nearest their limit when three show", () => {
  const sut = makeSUT();

  expect(
    sut.render(
      aSnapshot({
        usage: aUsage([
          aLongWindow({ id: "a", usedFraction: 0.7 }),
          aLongWindow({ id: "b", usedFraction: 0.4 }),
          aLongWindow({ id: "c", usedFraction: 0.5 }),
        ]),
      }),
    ),
  ).toEqual([
    { text: "a ███░░ 70%", tone: "success" },
    { text: "·", tone: "dim" },
    { text: "c ██░░░ 50%", tone: "success" },
  ]);
});

test("dims a stale reading", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot({ now: THE_STALE_AGE, usage: aUsage([aLongWindow()]) }))).toEqual([
    { text: "7d ██░░░ 45%", tone: "dim" },
  ]);
});

test("drops a window whose reset has passed since the reading", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot({ now: 2 * AN_HOUR, usage: aUsage([aLongWindow({ resetsAt: AN_HOUR })]) }))).toEqual([]);
});

test("takes the tone of each window's share", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot({ usage: aUsage([aLongWindow({ usedFraction: 0.8 })]) }))).toEqual([
    { text: "7d ████░ 80%", tone: "warning" },
  ]);
});

test("names the plan of the account in use before its figures", () => {
  const sut = makeSUT();
  const usage = { readAt: 0, accounts: [anAccount({ plan: "Max 20x", windows: [aLongWindow()] })] };

  expect(sut.render(aSnapshot({ usage }))).toEqual([
    { text: "Max 20x", tone: "dim" },
    { text: "7d ██░░░ 45%", tone: "success" },
  ]);
});

test("says nothing of the plan while no window shows", () => {
  const sut = makeSUT();
  const usage = {
    readAt: 0,
    accounts: [anAccount({ plan: "Max 20x", windows: [aLongWindow({ usedFraction: 0.1 })] })],
  };

  expect(sut.render(aSnapshot({ usage }))).toEqual([]);
});

test("leaves the plan out on a pane too narrow for tier names", () => {
  const sut = makeSUT();
  const usage = { readAt: 0, accounts: [anAccount({ plan: "Max 20x", windows: [aLongWindow()] })] };

  expect(sut.render(aSnapshot({ tier: "short names", usage }))).toEqual([{ text: "7d 45%", tone: "success" }]);
});

test("adds the user part of the account's email on a pane with room for it", () => {
  const sut = makeSUT();
  const account = anAccount({ plan: "Max 20x", email: "owner@example.com", windows: [aLongWindow({ tier: "fable" })] });

  expect(sut.render(aSnapshot({ tier: "with email", usage: { readAt: 0, accounts: [account] } }))).toEqual([
    { text: "Max 20x owner", tone: "dim" },
    { text: "Fable ██░░░ 45%", tone: "success" },
  ]);
});

test("adds the whole email on a status line with room for it", () => {
  const sut = makeSUT();
  const account = anAccount({ plan: "Max 20x", email: "owner@example.com", windows: [aLongWindow({ tier: "fable" })] });

  expect(sut.render(aSnapshot({ tier: "with whole email", usage: { readAt: 0, accounts: [account] } }))).toEqual([
    { text: "Max 20x owner@example.com", tone: "dim" },
    { text: "Fable ██░░░ 45%", tone: "success" },
  ]);
});

function makeSUT() {
  const sut = new UsageStatusPart({ warnAt: 80, alertAt: 95, showLongWindowsAt: 30, showShortWindowsAt: 50 });
  trackForMemoryLeaks(sut, "UsageStatusPart");
  return sut;
}

test("separates the windows with a dim dot, so each window reads as a group", () => {
  const sut = makeSUT();

  expect(
    sut.render(
      aSnapshot({
        usage: aUsage([aLongWindow({ id: "a", usedFraction: 0.7 }), aLongWindow({ id: "b", usedFraction: 0.5 })]),
      }),
    ),
  ).toEqual([
    { text: "a ███░░ 70%", tone: "success" },
    { text: "·", tone: "dim" },
    { text: "b ██░░░ 50%", tone: "success" },
  ]);
});

test("draws a bar of five cells between the name and the percent", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot({ usage: aUsage([aLongWindow({ usedFraction: 0.45 })]) }))).toEqual([
    { text: "7d ██░░░ 45%", tone: "success" },
  ]);
});

test("leaves the bar out on a pane too narrow for names", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot({ tier: "short names", usage: aUsage([aLongWindow({ usedFraction: 0.45 })]) }))).toEqual([
    { text: "7d 45%", tone: "success" },
  ]);
});

test("shows how far a window is ahead of an even pace, after its percent", () => {
  const sut = makeSUT();
  const window = aLongWindow({ usedFraction: 0.7, resetsAt: 3.5 * A_DAY });

  expect(sut.render(aSnapshot({ usage: aUsage([window]) }))).toEqual([
    { text: "7d ███░░ 70%", tone: "success" },
    { text: "↑20%", tone: "warning" },
    { text: "\uf1da 3d", tone: "dim" },
  ]);
});

test("leaves the pace out on a pane too narrow for names", () => {
  const sut = makeSUT();
  const window = aLongWindow({ usedFraction: 0.7, resetsAt: 3.5 * A_DAY });

  expect(sut.render(aSnapshot({ tier: "short names", usage: aUsage([window]) }))).toEqual([
    { text: "7d 70%", tone: "success" },
    { text: "\uf1da 3d", tone: "dim" },
  ]);
});
