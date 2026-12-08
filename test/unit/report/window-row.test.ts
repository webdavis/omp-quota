import { expect, test } from "bun:test";
import { windowRowOf } from "../../../src/report/window-row.ts";
import { aLongWindow } from "../../helpers/a-snapshot.ts";
import { aStyle } from "../../helpers/report-rows.ts";

const NOW = Date.UTC(2026, 11, 9);

test("names the window, draws the bar and says the percent used", () => {
  expect(windowRowOf(aLongWindow({ usedFraction: 0.139 }), NOW, aStyle())).toEqual({
    key: "this-week",
    value: [{ text: "█░░░░░░░░░  14% used", tone: "success" }],
  });
});

test("says when the window resets, after the percent", () => {
  const row = windowRowOf(aLongWindow({ resetsAt: Date.UTC(2026, 11, 12, 4) }), NOW, aStyle());

  expect(row.value[1]).toEqual({ text: "   resets Sat 4:00 AM (in 3d 4h)" });
});

test("colors the bar and the percent as a warning from the warn point", () => {
  const row = windowRowOf(aLongWindow({ usedFraction: 0.8 }), NOW, aStyle({ points: { warnAt: 80, alertAt: 95 } }));

  expect(row.value[0]).toEqual({ text: "████████░░  80% used", tone: "warning" });
});

test("colors the bar and the percent as an error from the alert point", () => {
  const row = windowRowOf(aLongWindow({ usedFraction: 0.95 }), NOW, aStyle({ points: { warnAt: 80, alertAt: 95 } }));

  expect(row.value[0]?.tone).toBe("error");
});
