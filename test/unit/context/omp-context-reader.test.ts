import { expect, test } from "bun:test";
import { OmpContextReader } from "../../../src/context/omp-context-reader.ts";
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

test("reads the size of the model's window", () => {
  const { sut } = makeSUT();

  expect(sut.read(undefined)?.windowTokens).toBe(1_000_000);
});

function makeSUT() {
  const omp = new OmpContextStub();
  const sut = new OmpContextReader(omp);
  trackForMemoryLeaks(sut, "OmpContextReader");
  trackForMemoryLeaks(omp, "OmpContextStub");
  return { sut, omp };
}
