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

test("hands each part the time, the width tier and the readings", () => {
  const { sut, readings, clock, pane, parts } = makeSUT();
  clock.time = 9;
  pane.width = 120;
  readings.latestContext = aContext();
  readings.latestUsage = aUsage([aLongWindow()]);
  readings.openWaits = [{ kind: "approval", since: 1 }];

  sut.refresh();

  expect(parts[0].messages).toEqual([
    {
      render: {
        now: 9,
        tier: "no countdown",
        context: aContext(),
        usage: aUsage([aLongWindow()]),
        waits: [{ kind: "approval", since: 1 }],
      },
    },
  ]);
});

test("shows the parts' pieces with a dot between parts, in order", () => {
  const { sut, surface } = makeSUT([new StatusPartSpy([{ text: "ctx 34%" }]), new StatusPartSpy([{ text: "7d 45%" }])]);

  sut.refresh();

  expect(surface.messages).toEqual([{ show: [{ text: "ctx 34%" }, { text: "·", tone: "dim" }, { text: "7d 45%" }] }]);
});

test("leaves no dot for a part that says nothing", () => {
  const { sut, surface } = makeSUT([new StatusPartSpy(), new StatusPartSpy([{ text: "ctx 34%" }])]);

  sut.refresh();

  expect(surface.messages).toEqual([{ show: [{ text: "ctx 34%" }] }]);
});

test("clears the status when no part says anything", () => {
  const { sut, surface } = makeSUT();

  sut.refresh();

  expect(surface.messages).toEqual(["clear"]);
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
