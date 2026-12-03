import { expect, test } from "bun:test";
import { isActingCopy } from "../../../src/status/acting-copy.ts";

test("the main agent's copy acts in the TUI", () => {
  expect(isActingCopy("main", true)).toBe(true);
});
