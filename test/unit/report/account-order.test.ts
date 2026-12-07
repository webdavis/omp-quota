import { expect, test } from "bun:test";
import { inReportOrder } from "../../../src/report/account-order.ts";
import { anAccount } from "../../helpers/a-snapshot.ts";

test("puts the account this session uses first", () => {
  const accounts = [anAccount({ provider: "openai-codex", inUse: false }), anAccount({ provider: "zai", inUse: true })];

  expect(inReportOrder(accounts).map(({ provider }) => provider)).toEqual(["zai", "openai-codex"]);
});

test("orders the other accounts by the name their provider is shown with", () => {
  const accounts = [anAccount({ provider: "zai", inUse: false }), anAccount({ provider: "anthropic", inUse: false })];

  expect(inReportOrder(accounts).map(({ provider }) => provider)).toEqual(["anthropic", "zai"]);
});
