import { expect, test } from "bun:test";
import { SystemClock } from "../../../src/readings/system-clock.ts";

test("gives the time now", () => {
  const sut = new SystemClock();

  expect(Math.abs(sut.now() - Date.now())).toBeLessThan(1_000);
});
