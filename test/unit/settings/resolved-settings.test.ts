import { expect, test } from "bun:test";
import { resolvedSettingsOf } from "../../../src/settings/resolved-settings.ts";

const DEFAULTS = { showLongWindowsAt: 30, showShortWindowsAt: 50, warnAt: 80, alertAt: 95, notices: [] };

test("resolves to the defaults with nothing stored", () => {
  expect(resolvedSettingsOf({})).toEqual(DEFAULTS);
});

test("resolves to a stored value", () => {
  expect(resolvedSettingsOf({ warnAt: 70, showLongWindowsAt: 0 })).toEqual({
    ...DEFAULTS,
    warnAt: 70,
    showLongWindowsAt: 0,
  });
});

test("resolves to the default, with a notice, for a value out of range", () => {
  expect(resolvedSettingsOf({ alertAt: 101, warnAt: "high" })).toEqual({
    ...DEFAULTS,
    notices: [
      "omp-quota: warnAt must be a number from 0 to 100, so 80 is used.",
      "omp-quota: alertAt must be a number from 0 to 100, so 95 is used.",
    ],
  });
});
