import { expect, test } from "bun:test";
import { AttentionStatusPart } from "../../../src/attention/attention-status-part.ts";
import { aSnapshot } from "../../helpers/a-snapshot.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { A_MINUTE } from "../../helpers/usage-times.ts";

test("says nothing with no open wait", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot())).toEqual([]);
});

function makeSUT() {
  const sut = new AttentionStatusPart();
  trackForMemoryLeaks(sut, "AttentionStatusPart");
  return sut;
}
