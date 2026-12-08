import { expect, test } from "bun:test";
import { OmpReplies, type ReplyBlock, type SessionEntry } from "../../../../src/report/buttons/omp-replies.ts";
import { trackForMemoryLeaks } from "../../../helpers/track-for-memory-leaks.ts";

test("draws what was attached under the latest reply, and redraws that reply", () => {
  const { sut, redrawn } = makeSUT();
  sut.drawn(aBlock());

  const attached = sut.attach("[claude:](omp-quota:open/0)");

  expect(attached).toBe("under the last entry");
  expect(redrawn).toEqual([7]);
  expect(sut.drawn(aBlock())).toBe("Done.\n\n---\n\n[claude:](omp-quota:open/0)");
});

test("still attaches under the latest reply when something else came after it, and says so", () => {
  const { sut, redrawn, session } = makeSUT();
  sut.drawn(aBlock());
  session.branch.push({ type: "message", message: { role: "bashExecution", timestamp: 9 } });

  expect(sut.attach("rows")).toBe("above later entries");
  expect(redrawn).toEqual([7]);
});

test("keeps the report, and its buttons, only under the reply the latest report went to", () => {
  const { sut, session } = makeSUT();
  sut.drawn(aBlock());
  sut.attach("first report");
  sut.drawn(aBlock({ message: { timestamp: 9, content: [{ type: "text" }] } }));
  session.branch.push({ type: "message", message: { role: "assistant", timestamp: 9 } });

  sut.attach("second report");

  expect(sut.drawn(aBlock())).toBeUndefined();
  expect(sut.drawn(aBlock({ message: { timestamp: 9, content: [{ type: "text" }] } }))).toBe(
    "Done.\n\n---\n\nsecond report",
  );
});

test("counts the reply as last when only entries omp does not draw follow it", () => {
  const { sut, session } = makeSUT();
  sut.drawn(aBlock());
  session.branch.push({ type: "credential_pin" }, { type: "model_usage" });

  expect(sut.attach("rows")).toBe("under the last entry");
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
  const session: { branch: SessionEntry[] } = {
    branch: [{ type: "message", message: { role: "assistant", timestamp: 7 } }],
  };
  const sut = new OmpReplies(() => ({
    ui: { rerenderMessage: (reply) => void redrawn.push(reply) },
    sessionManager: { getBranch: () => session.branch },
  }));
  trackForMemoryLeaks(sut, "OmpReplies");
  return { sut, redrawn, session };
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
