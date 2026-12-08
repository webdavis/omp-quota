import { expect, test } from "bun:test";
import { isPricedHigher } from "../../../src/context/long-context-price.ts";
import { aContext } from "../../helpers/a-snapshot.ts";

const THRESHOLD = 200_000;

function priced(tokens: number, inclusive: boolean) {
  return isPricedHigher(aContext({ tokens, longContext: { inputThreshold: THRESHOLD, inclusive } }));
}

test("is priced higher at the threshold when the model includes it", () => {
  expect(priced(THRESHOLD, true)).toBe(true);
});

test("is not priced higher at the threshold when the model does not include it", () => {
  expect(priced(THRESHOLD, false)).toBe(false);
});

test("is priced higher over the threshold either way", () => {
  expect([priced(THRESHOLD + 1, false), priced(THRESHOLD + 1, true)]).toEqual([true, true]);
});

test("is not priced higher under the threshold either way", () => {
  expect([priced(THRESHOLD - 1, false), priced(THRESHOLD - 1, true)]).toEqual([false, false]);
});

test("is never priced higher for a model with no long-context price", () => {
  expect(isPricedHigher(aContext({ tokens: 900_000 }))).toBe(false);
});
