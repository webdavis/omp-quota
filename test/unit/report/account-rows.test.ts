import { expect, test } from "bun:test";
import { accountRowsOf } from "../../../src/report/account-rows.ts";
import { aLongWindow, anAccount } from "../../helpers/a-snapshot.ts";
import { aStyle, textOfRow } from "../../helpers/report-rows.ts";

const NOW = Date.UTC(2026, 11, 9);

test("heads an account with its provider's name, its plan and its email", () => {
  const account = anAccount({ provider: "anthropic", plan: "Max 20x", email: "owner@example.com", windows: [] });

  expect(accountRowsOf(account, NOW, aStyle())[0]).toEqual({
    key: "claude",
    value: [{ text: "Max 20x, owner@example.com" }],
  });
});

test("leaves out a plan or an email that omp did not report", () => {
  const rows = accountRowsOf(anAccount({ provider: "openai-codex", plan: "pro", windows: [] }), NOW, aStyle());

  expect(textOfRow(rows, "codex")).toBe("pro");
});

test("marks the account this session uses, under its heading", () => {
  const inUse = accountRowsOf(anAccount({ inUse: true, windows: [] }), NOW, aStyle());
  const other = accountRowsOf(anAccount({ inUse: false, windows: [] }), NOW, aStyle());

  expect(inUse[1]).toEqual({ key: "", value: [{ text: "▶ this session's account", tone: "accent" }] });
  expect(other).toHaveLength(1);
});

test("lists the account's windows under it", () => {
  const account = anAccount({ inUse: false, windows: [aLongWindow(), aLongWindow({ tier: "fable" })] });

  expect(accountRowsOf(account, NOW, aStyle()).map(({ key }) => key)).toEqual(["claude", "this-week", "fable"]);
});
