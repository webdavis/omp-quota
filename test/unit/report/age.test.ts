import { expect, test } from "bun:test";
import { ageOf } from "../../../src/report/age.ts";
import { A_MINUTE } from "../../helpers/usage-times.ts";

test("says an age in whole minutes", () => {
  expect(ageOf(0, 2 * A_MINUTE + 59_000)).toBe("2m ago");
});
