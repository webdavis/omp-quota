import { expect, test } from "bun:test";
import { OmpReplies, type ReplyBlock } from "../../../../src/report/buttons/omp-replies.ts";
import { trackForMemoryLeaks } from "../../../helpers/track-for-memory-leaks.ts";

test("draws what was attached under the latest reply, and redraws that reply", () => {
  const { sut, redrawn } = makeSUT();
  sut.drawn(aBlock());

  const attached = sut.attach("[claude:](omp-quota:open/0)");

  expect(attached).toBe("under the last entry");
  expect(redrawn).toEqual([7]);
  expect(sut.drawn(aBlock())).toBe("Done.\n\n---\n\n[claude:](omp-quota:open/0)");
});

function aBlock(overrides: Partial<ReplyBlock> = {}): ReplyBlock {
  return {
    message: { timestamp: 7, content: [{ type: "text" }] },
    contentIndex: 0,
    text: "Done.",
    streaming: false,
    ...overrides,
  };
}

function makeSUT() {
  const redrawn: number[] = [];
  const sut = new OmpReplies(() => ({ rerenderMessage: (reply) => void redrawn.push(reply) }));
  trackForMemoryLeaks(sut, "OmpReplies");
  return { sut, redrawn };
}

test("attaches nothing before any reply was drawn", () => {
  const { sut, redrawn } = makeSUT();

  expect(sut.attach("rows")).toBe("nowhere");
  expect(redrawn).toEqual([]);
});

test("leaves an older reply as it was", () => {
  const { sut } = makeSUT();
  sut.drawn(aBlock());
  sut.attach("rows");

  expect(sut.drawn(aBlock({ message: { timestamp: 3, content: [{ type: "text" }] } }))).toBeUndefined();
});

test("leaves a reply alone while it is still being written", () => {
  const { sut } = makeSUT();
  sut.drawn(aBlock());
  sut.attach("rows");

  expect(sut.drawn(aBlock({ streaming: true }))).toBeUndefined();
});

test("draws under the last text of a reply only", () => {
  const { sut } = makeSUT();
  const message = { timestamp: 7, content: [{ type: "text" }, { type: "toolCall" }, { type: "text" }] };
  sut.drawn(aBlock({ message }));
  sut.attach("rows");

  expect(sut.drawn(aBlock({ message, contentIndex: 0 }))).toBeUndefined();
  expect(sut.drawn(aBlock({ message, contentIndex: 2 }))).toContain("rows");
});
