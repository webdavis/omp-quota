import { expect, test } from "bun:test";
import { widthTierOf } from "../../../src/status/width-tier.ts";
import {
  A_WIDE_PANE,
  TOO_NARROW_FOR_COUNTDOWNS,
  TOO_NARROW_FOR_TIER_NAMES,
  TOO_NARROW_FOR_USAGE,
} from "../../helpers/pane-widths.ts";

test("a wide pane gives the full tier", () => {
  expect(widthTierOf(A_WIDE_PANE)).toBe("full");
});

test("a pane just under the full width cuts tier names", () => {
  expect(widthTierOf(TOO_NARROW_FOR_TIER_NAMES)).toBe("short names");
});

test("a pane just under the next width drops the countdown", () => {
  expect(widthTierOf(TOO_NARROW_FOR_COUNTDOWNS)).toBe("no countdown");
});

test("a pane just under the last width drops usage", () => {
  expect(widthTierOf(TOO_NARROW_FOR_USAGE)).toBe("no usage");
});
