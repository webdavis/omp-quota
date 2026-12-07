import { expect, test } from "bun:test";
import { contextRowsOf } from "../../../src/report/context-rows.ts";
import { aContext } from "../../helpers/a-snapshot.ts";

test("says the tokens used, the size of the window and the share of it", () => {
  const rows = contextRowsOf(aContext({ tokens: 27_871, windowTokens: 1_000_000, percentOfWindow: 2.7871 }));

  expect(rows[0]).toEqual({
    key: "context-used",
    value: [{ text: "27,871 of 1,000,000 tokens (3% of the window)" }],
  });
});
