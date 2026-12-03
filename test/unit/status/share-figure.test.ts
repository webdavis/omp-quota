import { expect, test } from "bun:test";
import { shareFigureOf } from "../../../src/status/share-figure.ts";

const POINTS = { warnAt: 80, alertAt: 95 };

test("a share under the warn point has no tone", () => {
  expect(shareFigureOf(79, POINTS)).toEqual({ text: "79%" });
});
