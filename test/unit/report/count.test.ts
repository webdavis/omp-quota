import { expect, test } from "bun:test";
import { countOf } from "../../../src/report/count.ts";

test("writes a count with thousands separators", () => {
  expect(countOf(1_000_000)).toBe("1,000,000");
});
