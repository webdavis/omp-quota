import { expect, test } from "bun:test";
import { windowNameOf } from "../../../src/report/window-name.ts";
import { aLongWindow, aShortWindow } from "../../helpers/a-snapshot.ts";

test("calls a seven-day window this-week", () => {
  expect(windowNameOf(aLongWindow({ id: "7d" }))).toBe("this-week");
});

test("calls a five-hour window 5-hour-limit", () => {
  expect(windowNameOf(aShortWindow({ id: "5h" }))).toBe("5-hour-limit");
});

test("calls a tier's window by the tier's name", () => {
  expect(windowNameOf(aLongWindow({ id: "7d", tier: "fable" }))).toBe("fable");
});

test("keeps the id of a window it has no plainer name for", () => {
  expect(windowNameOf(aLongWindow({ id: "monthly" }))).toBe("monthly");
});
