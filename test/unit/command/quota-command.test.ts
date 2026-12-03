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

function makeSUT() {
  const readings = new ReadingsStub();
  const clock = new ClockStub();
  const sut = new QuotaCommand(readings, clock);
  trackForMemoryLeaks(sut, "QuotaCommand");
  trackForMemoryLeaks(readings, "ReadingsStub");
  trackForMemoryLeaks(clock, "ClockStub");
  return { sut, readings, clock };
}
