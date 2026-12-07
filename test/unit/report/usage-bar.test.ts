import { expect, test } from "bun:test";
import { usageBarOf } from "../../../src/report/usage-bar.ts";

test("fills one cell of ten for each full tenth used", () => {
  expect(usageBarOf(0.39)).toBe("███░░░░░░░");
});
