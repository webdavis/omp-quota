import { expect, test } from "bun:test";
import { ChipRefresher } from "../../../src/status/chip-refresher.ts";
import type { StatusPart } from "../../../src/status/status-part.ts";
import { TIERS_RICHEST_FIRST, type WidthTier } from "../../../src/status/width-tier.ts";
import { aContext, aLongWindow, aUsage } from "../../helpers/a-snapshot.ts";
import { ClockStub } from "../../helpers/clock-stub.ts";
import { PaneStub } from "../../helpers/pane-stub.ts";
import { RoomSpy } from "../../helpers/room-spy.ts";
import { ReadingsStub } from "../../helpers/readings-stub.ts";
import { StatusPartSpy } from "../../helpers/status-part-spy.ts";
import { StatusSurfaceSpy } from "../../helpers/status-surface-spy.ts";
import { TierEchoPart } from "../../helpers/tier-echo-part.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("init does not message its collaborators", () => {
  const part = new StatusPartSpy();
  const { surface, room } = makeSUT([part]);

  expect([surface.messages, room.messages, part.messages]).toEqual([[], [], []]);
});

test("hands each part the time and the readings, once for each width tier, richest first", () => {
  const part = new StatusPartSpy();
  const { sut, readings, clock } = makeSUT([part]);
  clock.time = 9;
  readings.latestContext = aContext();
  readings.latestUsage = aUsage([aLongWindow()]);
  readings.openWaits = [{ kind: "approval", since: 1 }];

  sut.refresh();

  const readingsAt9 = {
    now: 9,
    context: aContext(),
    usage: aUsage([aLongWindow()]),
    waits: [{ kind: "approval" as const, since: 1 }],
  };
  expect(part.messages).toEqual(
    TIERS_RICHEST_FIRST.map((tier) => ({
      render: { ...readingsAt9, tier },
    })),
  );
});

test("shows the chip of the width tier the pane's width picks until the status line is laid out", () => {
  const { sut, pane, surface } = makeSUT([new TierEchoPart()]);
  pane.width = 150;

  sut.refresh();

  expect(surface.messages).toEqual([{ show: [{ text: "short names" }] }]);
});

test("offers the status line the chip shown and the chip of every width tier, richest first", () => {
  const { sut, pane, room } = makeSUT([new TierEchoPart(), new StatusPartSpy([{ text: "ctx 34%" }])]);
  pane.width = 150;

  sut.refresh();

  expect(room.offeredChips()).toEqual({
    shown: "short names · ctx 34%",
    chips: TIERS_RICHEST_FIRST.map((tier) => `${tier} · ctx 34%`),
  });
});

test("shows the richest chip the status line has room for, whatever the pane's width", () => {
  const { sut, pane, room, surface } = makeSUT([new TierEchoPart()]);
  pane.width = 250;
  sut.refresh();

  room.layOut(roomFor("no countdown"));

  expect(surface.messages.at(-1)).toEqual({ show: [{ text: "no countdown" }] });
});

test("keeps the chip that fits when the readings refresh", () => {
  const { sut, pane, room, surface } = makeSUT([new TierEchoPart()]);
  pane.width = 250;
  sut.refresh();
  room.layOut(roomFor("full"));

  sut.refresh();

  expect(surface.messages.at(-1)).toEqual({ show: [{ text: "full" }] });
});

test("shows the shortest chip when the status line has room for none", () => {
  const { sut, room, surface } = makeSUT([new TierEchoPart()]);
  sut.refresh();

  room.layOut(TIERS_RICHEST_FIRST.map(() => false));

  expect(surface.messages.at(-1)).toEqual({ show: [{ text: "no usage" }] });
});

test("offers nothing once the status clears", () => {
  const part = new StatusPartSpy([{ text: "ctx 34%" }]);
  const { sut, room } = makeSUT([part]);
  sut.refresh();
  part.pieces = [];

  sut.refresh();

  expect(room.offeredChips()).toBeUndefined();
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

function makeSUT(parts: StatusPart[] = [new StatusPartSpy()]) {
  const readings = new ReadingsStub();
  const clock = new ClockStub();
  const pane = new PaneStub();
  const surface = new StatusSurfaceSpy();
  const room = new RoomSpy();
  const sut = new ChipRefresher(readings, clock, pane, parts, surface, room);
  for (const [instance, name] of [
    [sut, "ChipRefresher"],
    [readings, "ReadingsStub"],
    [clock, "ClockStub"],
    [pane, "PaneStub"],
    [surface, "StatusSurfaceSpy"],
    [room, "RoomSpy"],
    ...parts.map((part) => [part, "StatusPart"] as const),
  ] as const)
    trackForMemoryLeaks(instance, name);
  return { sut, readings, clock, pane, surface, room, parts };
}

function roomFor(richest: WidthTier): boolean[] {
  return TIERS_RICHEST_FIRST.map((_, index) => index >= TIERS_RICHEST_FIRST.indexOf(richest));
}
