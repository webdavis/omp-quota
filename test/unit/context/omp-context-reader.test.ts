import { expect, test } from "bun:test";
import { OmpContextReader } from "../../../src/context/omp-context-reader.ts";
import { ClockStub } from "../../helpers/clock-stub.ts";
import { A_MODEL, aSource, OmpContextStub } from "../../helpers/omp-context-stub.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("reads the main agent's usage and ceiling", () => {
  const { sut } = makeSUT();

  expect(sut.read(undefined)).toEqual({
    tokens: 170_000,
    windowTokens: 1_000_000,
    percentOfWindow: 17,
    ceilingPercentOfWindow: 50,
  });
});

test("reads a subagent from omp's agent registry", () => {
  const { sut, omp } = makeSUT();
  omp.agents.set("0-Explore", aSource(40_000));

  expect(sut.read("0-Explore")?.tokens).toBe(40_000);
});

test("gives no reading for an agent with no session", () => {
  const { sut } = makeSUT();

  expect(sut.read("0-Parked")).toBeUndefined();
});

test("says the ceiling is off when omp gives none", () => {
  const { sut, omp } = makeSUT();
  omp.ceiling = () => null;

  expect(sut.read(undefined)?.ceilingPercentOfWindow).toBe("off");
});

test("says the ceiling is unreadable when omp's read throws", () => {
  const { sut, omp } = makeSUT();
  omp.ceiling = () => {
    throw new Error("moved");
  };

  expect(sut.read(undefined)?.ceilingPercentOfWindow).toBe("unreadable");
});

test("gives the model's long-context price threshold, and whether the threshold itself is priced higher", () => {
  const { sut, omp } = makeSUT();
  omp.mainSource = aSource(170_000, {
    ...A_MODEL,
    cost: { longContext: { inputThreshold: 272_000, inputThresholdInclusive: true } },
  });

  expect(sut.read(undefined)?.longContext).toEqual({ inputThreshold: 272_000, inclusive: true });
});

test("takes a threshold that does not say it is inclusive as exclusive", () => {
  const { sut, omp } = makeSUT();
  omp.mainSource = aSource(170_000, { ...A_MODEL, cost: { longContext: { inputThreshold: 272_000 } } });

  expect(sut.read(undefined)?.longContext).toEqual({ inputThreshold: 272_000, inclusive: false });
});

test("takes the long-context threshold of a dated price card once it has started", () => {
  const { sut, omp, clock } = makeSUT();
  clock.time = 2_000;
  omp.mainSource = aSource(170_000, {
    ...A_MODEL,
    cost: {
      longContext: { inputThreshold: 200_000 },
      timeBased: { effectiveRates: [{ effectiveFrom: 1_000, longContext: { inputThreshold: 400_000 } }] },
    },
  });

  expect(sut.read(undefined)?.longContext).toEqual({ inputThreshold: 400_000, inclusive: false });
});

test("keeps the model's own long-context threshold until its first dated price card starts", () => {
  const { sut, omp, clock } = makeSUT();
  clock.time = 500;
  omp.mainSource = aSource(170_000, {
    ...A_MODEL,
    cost: {
      longContext: { inputThreshold: 200_000 },
      timeBased: { effectiveRates: [{ effectiveFrom: 1_000, longContext: { inputThreshold: 400_000 } }] },
    },
  });

  expect(sut.read(undefined)?.longContext).toEqual({ inputThreshold: 200_000, inclusive: false });
});

test("takes the newest dated price card that has started, in whatever order omp lists them", () => {
  const { sut, omp, clock } = makeSUT();
  clock.time = 5_000;
  omp.mainSource = aSource(170_000, {
    ...A_MODEL,
    cost: {
      timeBased: {
        effectiveRates: [
          { effectiveFrom: 1_000, longContext: { inputThreshold: 200_000 } },
          { effectiveFrom: 9_000, longContext: { inputThreshold: 800_000 } },
          { effectiveFrom: 3_000, longContext: { inputThreshold: 400_000 } },
        ],
      },
    },
  });

  expect(sut.read(undefined)?.longContext).toEqual({ inputThreshold: 400_000, inclusive: false });
});

test("gives no long-context threshold once a dated price card without one starts", () => {
  const { sut, omp, clock } = makeSUT();
  clock.time = 2_000;
  omp.mainSource = aSource(170_000, {
    ...A_MODEL,
    cost: { longContext: { inputThreshold: 200_000 }, timeBased: { effectiveRates: [{ effectiveFrom: 1_000 }] } },
  });

  expect(sut.read(undefined)?.longContext).toBeUndefined();
});

test("reads the size of the model's window", () => {
  const { sut } = makeSUT();

  expect(sut.read(undefined)?.windowTokens).toBe(1_000_000);
});

function makeSUT() {
  const omp = new OmpContextStub();
  const clock = new ClockStub();
  const sut = new OmpContextReader(omp, clock);
  trackForMemoryLeaks(sut, "OmpContextReader");
  trackForMemoryLeaks(omp, "OmpContextStub");
  trackForMemoryLeaks(clock, "ClockStub");
  return { sut, omp, clock };
}
