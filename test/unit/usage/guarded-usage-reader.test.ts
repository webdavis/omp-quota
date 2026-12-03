import { expect, test } from "bun:test";
import { GuardedUsageReader } from "../../../src/usage/guarded-usage-reader.ts";
import { aLongWindow } from "../../helpers/a-snapshot.ts";
import { StatusSurfaceSpy } from "../../helpers/status-surface-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { UsageReaderSpy } from "../../helpers/usage-reader-spy.ts";

test("passes windows through", async () => {
  const { sut, inner } = makeSUT();
  inner.windows = [aLongWindow()];

  expect(await sut.read()).toEqual([aLongWindow()]);
});

function makeSUT() {
  const inner = new UsageReaderSpy();
  const surface = new StatusSurfaceSpy();
  const sut = new GuardedUsageReader(inner, surface);
  trackForMemoryLeaks(sut, "GuardedUsageReader");
  trackForMemoryLeaks(inner, "UsageReaderSpy");
  trackForMemoryLeaks(surface, "StatusSurfaceSpy");
  return { sut, inner, surface };
}
