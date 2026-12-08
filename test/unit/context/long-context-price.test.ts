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
