import { expect, test } from "bun:test";
import { timeLeftOf } from "../../../src/report/time-left.ts";
import { A_DAY, A_MINUTE, AN_HOUR } from "../../helpers/usage-times.ts";

test("says days and hours", () => {
  expect(timeLeftOf(3 * A_DAY + 4 * AN_HOUR + 59 * A_MINUTE)).toBe("3d 4h");
});

test("says hours and minutes under a day", () => {
  expect(timeLeftOf(2 * AN_HOUR + 10 * A_MINUTE)).toBe("2h 10m");
});

test("says minutes under an hour", () => {
  expect(timeLeftOf(45 * A_MINUTE)).toBe("45m");
});

test("leaves out a smaller unit that is zero", () => {
  expect([timeLeftOf(3 * A_DAY), timeLeftOf(2 * AN_HOUR)]).toEqual(["3d", "2h"]);
});
