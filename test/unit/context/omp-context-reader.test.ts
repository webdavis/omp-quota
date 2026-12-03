import { expect, test } from "bun:test";
import { OmpContextReader } from "../../../src/context/omp-context-reader.ts";
import { A_MODEL, aSource, OmpContextStub } from "../../helpers/omp-context-stub.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("reads the main agent's usage and ceiling", () => {
  const { sut } = makeSUT();

  expect(sut.read(undefined)).toEqual({ tokens: 170_000, percentOfWindow: 17, ceilingPercentOfWindow: 50 });
});

function makeSUT() {
  const omp = new OmpContextStub();
  const sut = new OmpContextReader(omp);
  trackForMemoryLeaks(sut, "OmpContextReader");
  trackForMemoryLeaks(omp, "OmpContextStub");
  return { sut, omp };
}
