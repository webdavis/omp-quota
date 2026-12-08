import { expect, test } from "bun:test";
import { usageBarOf } from "../../../src/report/usage-bar.ts";

test("fills one cell of ten for each full tenth used", () => {
  expect(usageBarOf(0.39)).toBe("███░░░░░░░");
});

test("stays full when more than the limit is used", () => {
  expect(usageBarOf(1.2)).toBe("██████████");
});

test("draws a bar of the number of cells it is given", () => {
  expect(usageBarOf(0.45, 5)).toBe("██░░░");
});
