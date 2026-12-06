import { expect, test } from "bun:test";
import { QuotaCommand } from "../../../src/command/quota-command.ts";
import { aContext, aLongWindow, aUsage } from "../../helpers/a-snapshot.ts";
import { ClockStub } from "../../helpers/clock-stub.ts";
import { ReadingsStub } from "../../helpers/readings-stub.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { A_MINUTE } from "../../helpers/usage-times.ts";

test("says when nothing has been read yet", () => {
  const { sut } = makeSUT();

  expect(sut.text()).toBe("context: not read yet\nusage: not read yet");
});

test("says each reading and the age of the usage reading", () => {
  const { sut, readings, clock } = makeSUT();
  readings.latestContext = aContext({ percentOfWindow: 17.4 });
  readings.latestUsage = aUsage([aLongWindow(), aLongWindow({ tier: "fable", usedFraction: 0.62 })], 0);
  clock.time = 3 * A_MINUTE;

  expect(sut.text()).toBe(
    "context: 170000 tokens, 17% of the window, compaction at 50%\nusage: 7d 45%, fable 62%, read 3m ago",
  );
});

test("says the last usage error and its age", () => {
  const { sut, readings, clock } = makeSUT();
  readings.lastUsageError = { message: "offline", at: 0 };
  clock.time = 5 * A_MINUTE;

  expect(sut.text().split("\n").at(-1)).toBe("last usage error: offline, 5m ago");
});

test("says the last context error and its age", () => {
  const { sut, readings, clock } = makeSUT();
  readings.lastContextError = { message: "no session", at: 0 };
  clock.time = 2 * A_MINUTE;

  expect(sut.text().split("\n").at(-1)).toBe("last context error: no session, 2m ago");
});

function makeSUT() {
  const readings = new ReadingsStub();
  const clock = new ClockStub();
  const sut = new QuotaCommand(readings, clock);
  trackForMemoryLeaks(sut, "QuotaCommand");
  trackForMemoryLeaks(readings, "ReadingsStub");
  trackForMemoryLeaks(clock, "ClockStub");
  return { sut, readings, clock };
}
