import { expect, mock, test } from "bun:test";
import { OmpReplies, type ReplyBlock, type SessionEntry } from "../../../../src/report/buttons/omp-replies.ts";
import { trackForMemoryLeaks } from "../../../helpers/track-for-memory-leaks.ts";

test("draws what was attached under the latest reply, and redraws that reply", () => {
  const { sut, redrawn, otherwise } = makeSUT();
  sut.drawn(aBlock());

  sut.attach("[claude:](omp-quota:open/0)", otherwise);

  expect(otherwise).not.toHaveBeenCalled();
  expect(redrawn).toEqual([7]);
  expect(sut.drawn(aBlock())).toBe("Done.\n\n---\n\n[claude:](omp-quota:open/0)");
});

test("still attaches under the latest reply when something else came after it, and has the report printed at the bottom too", () => {
  const { sut, redrawn, session, otherwise } = makeSUT();
  sut.drawn(aBlock());
  session.branch.push({ type: "message", message: { role: "bashExecution", timestamp: 9 } });

  sut.attach("rows", otherwise);

  expect(otherwise).toHaveBeenCalledTimes(1);
  expect(redrawn).toEqual([7]);
});

test("keeps the report, and its buttons, only under the reply the latest report went to", () => {
  const { sut, session, otherwise } = makeSUT();
  sut.drawn(aBlock());
  sut.attach("first report", otherwise);
  sut.drawn(aBlock({ message: { timestamp: 9, content: [{ type: "text" }] } }));
  session.branch.push({ type: "message", message: { role: "assistant", timestamp: 9 } });

  sut.attach("second report", otherwise);

  expect(sut.drawn(aBlock())).toBeUndefined();
  expect(sut.drawn(aBlock({ message: { timestamp: 9, content: [{ type: "text" }] } }))).toBe(
    "Done.\n\n---\n\nsecond report",
  );
});

test("prints nothing more when only entries omp does not draw follow the reply", () => {
  const { sut, session, otherwise } = makeSUT();
  sut.drawn(aBlock());
  session.branch.push({ type: "credential_pin" }, { type: "model_usage" });

  sut.attach("rows", otherwise);

  expect(otherwise).not.toHaveBeenCalled();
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
  return { sut, redrawn, session, otherwise: mock(() => {}) };
}

test("attaches nothing before any reply was drawn, and has the report printed instead", () => {
  const { sut, redrawn, otherwise } = makeSUT();

  sut.attach("rows", otherwise);

  expect(otherwise).toHaveBeenCalledTimes(1);
  expect(redrawn).toEqual([]);
});

test("leaves an older reply as it was", () => {
  const { sut, otherwise } = makeSUT();
  sut.drawn(aBlock());
  sut.attach("rows", otherwise);

  expect(sut.drawn(aBlock({ message: { timestamp: 3, content: [{ type: "text" }] } }))).toBeUndefined();
});

test("leaves a reply alone while it is still being written", () => {
  const { sut, otherwise } = makeSUT();
  sut.drawn(aBlock());
  sut.attach("rows", otherwise);

  expect(sut.drawn(aBlock({ streaming: true }))).toBeUndefined();
});

test("draws under the last text of a reply only", () => {
  const { sut, otherwise } = makeSUT();
  const message = { timestamp: 7, content: [{ type: "text" }, { type: "toolCall" }, { type: "text" }] };
  sut.drawn(aBlock({ message }));
  sut.attach("rows", otherwise);

  expect(sut.drawn(aBlock({ message, contentIndex: 0 }))).toBeUndefined();
  expect(sut.drawn(aBlock({ message, contentIndex: 2 }))).toContain("rows");
});
