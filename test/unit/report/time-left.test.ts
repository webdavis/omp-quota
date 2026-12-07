import { expect, test } from "bun:test";
import { timeLeftOf } from "../../../src/report/time-left.ts";
import { A_DAY, A_MINUTE, AN_HOUR } from "../../helpers/usage-times.ts";

test("says days and hours", () => {
  expect(timeLeftOf(3 * A_DAY + 4 * AN_HOUR + 59 * A_MINUTE)).toBe("3d 4h");
});
