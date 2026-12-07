import { expect, test } from "bun:test";
import { windowRowOf } from "../../../src/report/window-row.ts";
import { aLongWindow } from "../../helpers/a-snapshot.ts";
import { aStyle } from "../../helpers/report-rows.ts";

const NOW = Date.UTC(2026, 11, 9);

test("names the window, draws the bar and says the percent used", () => {
  expect(windowRowOf(aLongWindow({ usedFraction: 0.139 }), NOW, aStyle())).toEqual({
    key: "this-week",
    value: [{ text: "█░░░░░░░░░  14% used" }],
  });
});
