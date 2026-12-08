import { expect, test } from "bun:test";
import { paceOf } from "../../../src/usage/pace.ts";
import { aLongWindow } from "../../helpers/a-snapshot.ts";
import { A_DAY } from "../../helpers/usage-times.ts";

const HALF_WAY = 3.5 * A_DAY;
const NOW = 0;

test("says how many points a window is ahead of an even burn, in the warning tone", () => {
  const window = aLongWindow({ usedFraction: 0.7, resetsAt: HALF_WAY });

  expect(paceOf(window, NOW)).toEqual({ text: "\u219120%", tone: "warning" });
});

test("uses the error tone when a window is 25 points or more ahead", () => {
  const window = aLongWindow({ usedFraction: 0.8, resetsAt: HALF_WAY });

  expect(paceOf(window, NOW)).toEqual({ text: "\u219130%", tone: "error" });
});

test("says how many points a window is behind an even burn, dim", () => {
  const window = aLongWindow({ usedFraction: 0.3, resetsAt: HALF_WAY });

  expect(paceOf(window, NOW)).toEqual({ text: "\u219320%", tone: "dim" });
});

test("says nothing within ten points of an even burn", () => {
  const window = aLongWindow({ usedFraction: 0.58, resetsAt: HALF_WAY });

  expect(paceOf(window, NOW)).toBeUndefined();
});

test("says nothing of a window whose reset is unknown", () => {
  expect(paceOf(aLongWindow({ usedFraction: 0.9 }), NOW)).toBeUndefined();
});

test("counts no more than the whole window as elapsed, whatever the reset says", () => {
  const window = aLongWindow({ usedFraction: 0.45, resetsAt: -10 * A_DAY });

  expect(paceOf(window, NOW)).toEqual({ text: "\u219355%", tone: "dim" });
});
