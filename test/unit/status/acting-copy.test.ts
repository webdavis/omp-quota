import { expect, test } from "bun:test";
import { isActingCopy } from "../../../src/status/acting-copy.ts";

test("the main agent's copy acts in the TUI", () => {
  expect(isActingCopy("main", true)).toBe(true);
});

test("a subagent's copy does not act", () => {
  expect(isActingCopy("sub", true)).toBe(false);
});
