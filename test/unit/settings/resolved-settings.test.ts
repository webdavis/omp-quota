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
