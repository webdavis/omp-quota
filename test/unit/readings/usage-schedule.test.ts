import { expect, test } from "bun:test";
import { usageReadIsDue } from "../../../src/readings/usage-schedule.ts";
import { THE_USAGE_INTERVAL } from "../../helpers/usage-times.ts";

test("a usage read is due when none was made", () => {
  expect(usageReadIsDue(0, undefined)).toBe(true);
});

test("a usage read is not due within the interval", () => {
  expect(usageReadIsDue(THE_USAGE_INTERVAL - 1, 0)).toBe(false);
});

test("a usage read is due once the interval has passed", () => {
  expect(usageReadIsDue(THE_USAGE_INTERVAL, 0)).toBe(true);
});
