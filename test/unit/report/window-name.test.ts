import { expect, test } from "bun:test";
import { windowNameOf } from "../../../src/report/window-name.ts";
import { aLongWindow, aShortWindow } from "../../helpers/a-snapshot.ts";

test("calls a seven-day window this-week", () => {
  expect(windowNameOf(aLongWindow({ id: "7d" }))).toBe("this-week");
});
