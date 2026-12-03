import { expect, test } from "bun:test";
import { GuardedContextReader } from "../../../src/context/guarded-context-reader.ts";
import { aContext } from "../../helpers/a-snapshot.ts";
import { ContextReaderSpy } from "../../helpers/context-reader-spy.ts";
import { StatusSurfaceSpy } from "../../helpers/status-surface-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("passes a reading through, for the agent asked about", () => {
  const { sut, inner } = makeSUT();
  inner.reading = aContext();

  expect([sut.read("0-Explore"), inner.messages]).toEqual([aContext(), [{ read: "0-Explore" }]]);
});

function makeSUT() {
  const inner = new ContextReaderSpy();
  const surface = new StatusSurfaceSpy();
  const sut = new GuardedContextReader(inner, surface);
  trackForMemoryLeaks(sut, "GuardedContextReader");
  trackForMemoryLeaks(inner, "ContextReaderSpy");
  trackForMemoryLeaks(surface, "StatusSurfaceSpy");
  return { sut, inner, surface };
}
