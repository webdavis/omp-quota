import { expect, test } from "bun:test";
import { isStale } from "../../../src/usage/staleness.ts";
import { THE_STALE_AGE } from "../../helpers/usage-times.ts";

test("a reading younger than the stale age is fresh", () => {
  expect(isStale(THE_STALE_AGE - 1, 0)).toBe(false);
});

test("a reading at the stale age is stale", () => {
  expect(isStale(THE_STALE_AGE, 0)).toBe(true);
});
