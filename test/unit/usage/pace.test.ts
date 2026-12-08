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
