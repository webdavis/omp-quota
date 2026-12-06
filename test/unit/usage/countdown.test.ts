import { expect, test } from "bun:test";
import { countdownTo } from "../../../src/usage/countdown.ts";
import { A_DAY, A_MINUTE, AN_HOUR } from "../../helpers/usage-times.ts";

test("a reset more than a day away counts in days", () => {
  expect(countdownTo(3 * A_DAY + AN_HOUR, 0)).toBe("3d");
});

test("a reset less than a day away counts in hours", () => {
  expect(countdownTo(5 * AN_HOUR + A_MINUTE, 0)).toBe("5h");
});

test("a reset less than an hour away counts in minutes", () => {
  expect(countdownTo(12 * A_MINUTE - 1, 0)).toBe("12m");
});

test("a reset in the past has no countdown", () => {
  expect(countdownTo(0, A_MINUTE)).toBe(undefined);
});
