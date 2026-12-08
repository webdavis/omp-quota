import { expect, test } from "bun:test";
import { paintedWith } from "../../../src/status/painted-piece.ts";

const THEME = {
  fg: (color: string, text: string) => `<${color}>${text}</${color}>`,
  palette: (slot: number, text: string) => `<slot ${slot}>${text}</slot>`,
  italic: (text: string) => `<em>${text}</em>`,
};

test("paints a piece in its tone's theme color", () => {
  expect(paintedWith(THEME, { text: "80%", tone: "warning" })).toBe("<warning>80%</warning>");
});

test("paints a highlight in the terminal's purple, in italics", () => {
  expect(paintedWith(THEME, { text: "← used by this session", tone: "highlight" })).toBe(
    "<em><slot 5>← used by this session</slot></em>",
  );
});
