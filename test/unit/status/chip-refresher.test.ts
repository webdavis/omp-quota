import { expect, test } from "bun:test";
import { ChipRefresher } from "../../../src/status/chip-refresher.ts";
import { aContext, aLongWindow, aUsage } from "../../helpers/a-snapshot.ts";
import { ClockStub } from "../../helpers/clock-stub.ts";
import { PaneStub } from "../../helpers/pane-stub.ts";
import { ReadingsStub } from "../../helpers/readings-stub.ts";
import { StatusPartSpy } from "../../helpers/status-part-spy.ts";
import { StatusSurfaceSpy } from "../../helpers/status-surface-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("init does not message its collaborators", () => {
  const { surface, parts } = makeSUT();

  expect([surface.messages, parts[0].messages]).toEqual([[], []]);
});

function makeSUT(parts: StatusPartSpy[] = [new StatusPartSpy()]) {
  const readings = new ReadingsStub();
  const clock = new ClockStub();
  const pane = new PaneStub();
  const surface = new StatusSurfaceSpy();
  const sut = new ChipRefresher(readings, clock, pane, parts, surface);
  for (const [instance, name] of [
    [sut, "ChipRefresher"],
    [readings, "ReadingsStub"],
    [clock, "ClockStub"],
    [pane, "PaneStub"],
    [surface, "StatusSurfaceSpy"],
    ...parts.map((part) => [part, "StatusPartSpy"] as const),
  ] as const)
    trackForMemoryLeaks(instance, name);
  return { sut, readings, clock, pane, surface, parts };
}
