import { expect, test } from "bun:test";
import { resetTextOf } from "../../../src/report/reset-text.ts";

const A_WEDNESDAY_AT_MIDNIGHT = Date.UTC(2026, 11, 9);
const THE_SATURDAY_AFTER_AT_FOUR = Date.UTC(2026, 11, 12, 4);

test("says the day, the time and the time left", () => {
  expect(resetTextOf(THE_SATURDAY_AFTER_AT_FOUR, A_WEDNESDAY_AT_MIDNIGHT, "UTC")).toBe("resets Sat 4:00 AM (in 3d 4h)");
});

test("says the day and the time in the given time zone", () => {
  expect(resetTextOf(THE_SATURDAY_AFTER_AT_FOUR, A_WEDNESDAY_AT_MIDNIGHT, "America/Chicago")).toBe(
    "resets Fri 10:00 PM (in 3d 4h)",
  );
});

test("leaves the time left out once the reset has passed", () => {
  expect(resetTextOf(THE_SATURDAY_AFTER_AT_FOUR, THE_SATURDAY_AFTER_AT_FOUR, "UTC")).toBe("resets Sat 4:00 AM");
});
