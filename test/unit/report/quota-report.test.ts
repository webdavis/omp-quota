import { expect, test } from "bun:test";
import { QuotaReport } from "../../../src/report/quota-report.ts";
import { aContext, aLongWindow, anAccount } from "../../helpers/a-snapshot.ts";
import { ClockStub } from "../../helpers/clock-stub.ts";
import { ReadingsStub } from "../../helpers/readings-stub.ts";
import { aStyle, textOfLines } from "../../helpers/report-rows.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { A_MINUTE } from "../../helpers/usage-times.ts";

function makeSUT() {
  const readings = new ReadingsStub();
  const clock = new ClockStub();
  const sut = new QuotaReport(readings, clock, aStyle());
  trackForMemoryLeaks(sut, "QuotaReport");
  trackForMemoryLeaks(readings, "ReadingsStub");
  trackForMemoryLeaks(clock, "ClockStub");
  return { sut, readings, clock };
}

test("reports the context first", () => {
  const { sut, readings } = makeSUT();
  readings.latestContext = aContext({ tokens: 27_871, percentOfWindow: 2.8, ceilingPercentOfWindow: "off" });

  expect(textOfLines(sut.lines())[0]).toBe("context-used:   27,871 of 1,000,000 tokens (3% of the window)");
});

test("reports each account after the context, the one this session uses first", () => {
  const { sut, readings } = makeSUT();
  readings.latestUsage = {
    readAt: 0,
    accounts: [
      anAccount({ provider: "openai-codex", inUse: false, plan: "pro", windows: [] }),
      anAccount({ provider: "anthropic", inUse: true, plan: "Max 20x", windows: [] }),
    ],
  };

  expect(textOfLines(sut.lines()).slice(2, 6)).toEqual([
    "claude:         Max 20x",
    "                ▶ this session's account",
    "",
    "codex:          pro",
  ]);
});

test("says usage has not been read yet", () => {
  const { sut } = makeSUT();

  expect(textOfLines(sut.lines())).toEqual(["context-used:   not read yet", "", "usage:          not read yet"]);
});

test("says the age of the usage reading once, as a dim line at the bottom", () => {
  const { sut, readings, clock } = makeSUT();
  readings.latestUsage = { readAt: 0, accounts: [anAccount({ windows: [aLongWindow()] })] };
  clock.time = 2 * A_MINUTE;

  expect(sut.lines().slice(-2)).toEqual([[], [{ text: "read 2m ago", tone: "dim" }]]);
});

test("says the last usage error and its age, at the bottom", () => {
  const { sut, readings, clock } = makeSUT();
  readings.lastReadError = { message: "offline", at: 0 };
  clock.time = 5 * A_MINUTE;

  expect(textOfLines(sut.lines()).at(-1)).toBe("last-usage-error:   offline, 5m ago");
});

test("says the last context error and its age, at the bottom", () => {
  const { sut, readings, clock } = makeSUT();
  readings.lastContextError = { message: "no session", at: 0 };
  clock.time = 2 * A_MINUTE;

  expect(textOfLines(sut.lines()).at(-1)).toBe("last-context-error:   no session, 2m ago");
});
