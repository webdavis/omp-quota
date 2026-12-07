import { expect, test } from "bun:test";
import { contextRowsOf } from "../../../src/report/context-rows.ts";
import { aContext } from "../../helpers/a-snapshot.ts";
import { textOfRow } from "../../helpers/report-rows.ts";

test("says the tokens used, the size of the window and the share of it", () => {
  const rows = contextRowsOf(aContext({ tokens: 27_871, windowTokens: 1_000_000, percentOfWindow: 2.7871 }));

  expect(rows[0]).toEqual({
    key: "context-used",
    value: [{ text: "27,871 of 1,000,000 tokens (3% of the window)" }],
  });
});

test("says where compaction starts, in tokens and as a share of the window", () => {
  const rows = contextRowsOf(aContext({ windowTokens: 1_000_000, ceilingPercentOfWindow: 50 }));

  expect(textOfRow(rows, "compacts-at")).toBe("500,000 tokens (50% of the window)");
});

test("says how many tokens are left until compaction", () => {
  const rows = contextRowsOf(aContext({ tokens: 27_871, windowTokens: 1_000_000, ceilingPercentOfWindow: 50 }));

  expect(textOfRow(rows, "until-compaction")).toBe("472,129 tokens");
});

test("leaves the compaction rows out when compaction is off", () => {
  const rows = contextRowsOf(aContext({ ceilingPercentOfWindow: "off" }));

  expect(rows.map(({ key }) => key)).toEqual(["context-used"]);
});

test("says the compaction point is unreadable when omp could not give it", () => {
  const rows = contextRowsOf(aContext({ ceilingPercentOfWindow: "unreadable" }));

  expect(rows.slice(1)).toEqual([{ key: "compacts-at", value: [{ text: "unreadable" }] }]);
});

test("says no tokens are left once the context is past the compaction point", () => {
  const rows = contextRowsOf(aContext({ tokens: 510_000, windowTokens: 1_000_000, ceilingPercentOfWindow: 50 }));

  expect(textOfRow(rows, "until-compaction")).toBe("0 tokens");
});

test("says the context has not been read yet", () => {
  expect(contextRowsOf(undefined)).toEqual([{ key: "context-used", value: [{ text: "not read yet" }] }]);
});
