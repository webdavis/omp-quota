import { expect, test } from "bun:test";
import { UsageStatusPart } from "../../../src/usage/usage-status-part.ts";
import { aLongWindow, aShortWindow, aSnapshot, aUsage } from "../../helpers/a-snapshot.ts";
import {
  TOO_NARROW_FOR_COUNTDOWNS,
  TOO_NARROW_FOR_TIER_NAMES,
  TOO_NARROW_FOR_USAGE,
} from "../../helpers/pane-widths.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { A_DAY, AN_HOUR, THE_STALE_AGE } from "../../helpers/usage-times.ts";

test("says nothing with no usage reading", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot())).toEqual([]);
});

function makeSUT() {
  const sut = new UsageStatusPart({ warnAt: 80, alertAt: 95 }, { long: 30, short: 50 });
  trackForMemoryLeaks(sut, "UsageStatusPart");
  return sut;
}
