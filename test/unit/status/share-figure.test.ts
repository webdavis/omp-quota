import { expect, test } from "bun:test";
import { shareFigureOf } from "../../../src/status/share-figure.ts";

const POINTS = { warnAt: 80, alertAt: 95 };

test("a share under the warn point has the success tone", () => {
  expect(shareFigureOf(79, POINTS)).toEqual({ text: "79%", tone: "success" });
});

test("a share at the warn point has the warning tone", () => {
  expect(shareFigureOf(80, POINTS)).toEqual({ text: "80%", tone: "warning" });
});

test("a share at the alert point has the error tone", () => {
  expect(shareFigureOf(95, POINTS).tone).toBe("error");
});

test("an alert's figure ends with an exclamation mark", () => {
  expect(shareFigureOf(95, POINTS).text).toBe("95%!");
});

test("a share shows as a whole percent", () => {
  expect(shareFigureOf(33.6, POINTS).text).toBe("34%");
});
