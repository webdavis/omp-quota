import { expect, test } from "bun:test";
import { countdownTo } from "../../../src/usage/countdown.ts";
import { A_DAY, A_MINUTE, AN_HOUR } from "../../helpers/usage-times.ts";

test("a reset more than a day away counts in days", () => {
  expect(countdownTo(3 * A_DAY + AN_HOUR, 0)).toBe("3d");
});
