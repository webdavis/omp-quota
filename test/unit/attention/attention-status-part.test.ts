import { expect, test } from "bun:test";
import { AttentionStatusPart } from "../../../src/attention/attention-status-part.ts";
import { aSnapshot } from "../../helpers/a-snapshot.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { A_MINUTE } from "../../helpers/usage-times.ts";

test("says nothing with no open wait", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot())).toEqual([]);
});

test("shows how long an approval has waited", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot({ now: 3 * A_MINUTE + 1, waits: [{ kind: "approval", since: 0 }] }))).toEqual([
    { text: "? 3m", tone: "warning" },
  ]);
});

test("shows how long a plan review has waited", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot({ now: A_MINUTE, waits: [{ kind: "plan review", since: 0 }] }))).toEqual([
    { text: "? 1m", tone: "warning" },
  ]);
});

test("shows a retry's attempt and limit", () => {
  const sut = makeSUT();

  expect(sut.render(aSnapshot({ waits: [{ kind: "retry", attempt: 2, maxAttempts: 5 }] }))).toEqual([
    { text: "↻ 2/5", tone: "warning" },
  ]);
});

test("shows the approval when a retry is open too", () => {
  const sut = makeSUT();

  expect(
    sut.render(
      aSnapshot({
        waits: [
          { kind: "retry", attempt: 2, maxAttempts: 5 },
          { kind: "approval", since: 0 },
        ],
      }),
    ),
  ).toEqual([{ text: "? 0m", tone: "warning" }]);
});

function makeSUT() {
  const sut = new AttentionStatusPart();
  trackForMemoryLeaks(sut, "AttentionStatusPart");
  return sut;
}
