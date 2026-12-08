import { expect, test } from "bun:test";
import { OmpTerminalWidth } from "../../../src/status/omp-terminal-width.ts";

test("follows the width omp's terminal driver last learned, which stdout can miss", () => {
  const sut = new OmpTerminalWidth(() => ({ columns: 250 }), { columns: 169 });

  expect(sut.columns).toBe(250);
});

test("falls back to stdout's width while no terminal driver runs", () => {
  const sut = new OmpTerminalWidth(() => null, { columns: 169 });

  expect(sut.columns).toBe(169);
});
