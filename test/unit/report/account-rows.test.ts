import { expect, test } from "bun:test";
import { accountRowsOf } from "../../../src/report/account-rows.ts";
import { aLongWindow, anAccount } from "../../helpers/a-snapshot.ts";
import { aStyle, textOfRow } from "../../helpers/report-rows.ts";

const NOW = Date.UTC(2026, 11, 9);

test("heads an account with its provider's name, its plan and its email", () => {
  const account = anAccount({
    provider: "anthropic",
    inUse: false,
    plan: "Max 20x",
    email: "owner@example.com",
    windows: [],
  });

  expect(accountRowsOf(account, NOW, aStyle())[0]).toEqual({
    key: "claude",
    value: [{ text: "Max 20x, " }, { text: "owner@example.com", button: { copies: "owner@example.com" } }],
    opens: "https://claude.ai/settings/usage",
  });
});

test("copies the account's email from the report", () => {
  const rows = accountRowsOf(anAccount({ email: "owner@example.com", windows: [] }), NOW, aStyle());

  expect(rows[0]?.value).toContainEqual({ text: "owner@example.com", button: { copies: "owner@example.com" } });
});

test("opens the provider's usage page from the account's row", () => {
  const claude = accountRowsOf(anAccount({ provider: "anthropic", windows: [] }), NOW, aStyle());
  const codex = accountRowsOf(anAccount({ provider: "openai-codex", windows: [] }), NOW, aStyle());

  expect([claude[0]?.opens, codex[0]?.opens]).toEqual([
    "https://claude.ai/settings/usage",
    "https://chatgpt.com/settings/usage?tab=overview",
  ]);
});

test("opens nothing for a provider whose usage page omp-quota does not know", () => {
  const rows = accountRowsOf(anAccount({ provider: "another-provider", windows: [] }), NOW, aStyle());

  expect(rows[0]?.opens).toBeUndefined();
});

test("leaves out a plan or an email that omp did not report", () => {
  const rows = accountRowsOf(
    anAccount({ provider: "openai-codex", inUse: false, plan: "pro", windows: [] }),
    NOW,
    aStyle(),
  );

  expect(textOfRow(rows, "codex")).toBe("pro");
});

test("points at the account this session uses, after its plan and email", () => {
  const inUse = accountRowsOf(anAccount({ inUse: true, plan: "Max 20x", windows: [] }), NOW, aStyle());
  const other = accountRowsOf(anAccount({ inUse: false, plan: "Max 20x", windows: [] }), NOW, aStyle());

  expect(inUse[0]?.value).toEqual([{ text: "Max 20x" }, { text: "   ← used by this session", tone: "highlight" }]);
  expect(other[0]?.value).toEqual([{ text: "Max 20x" }]);
});

test("lists the account's windows under it", () => {
  const account = anAccount({ inUse: false, windows: [aLongWindow(), aLongWindow({ tier: "fable" })] });

  expect(accountRowsOf(account, NOW, aStyle()).map(({ key }) => key)).toEqual(["claude", "this-week", "fable"]);
});
