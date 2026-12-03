import { expect, test } from "bun:test";
import { OmpUsageReader } from "../../../src/usage/omp-usage-reader.ts";
import { aLimit, OmpUsageSpy } from "../../helpers/omp-usage-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("asks omp for the active provider's usage, with its base address", async () => {
  const { sut, omp } = makeSUT();

  await sut.read();

  expect(omp.messages).toEqual([{ reports: { provider: "anthropic", baseUrl: "https://anthropic.example" } }]);
});

function makeSUT() {
  const omp = new OmpUsageSpy();
  const sut = new OmpUsageReader(() => omp);
  trackForMemoryLeaks(sut, "OmpUsageReader");
  trackForMemoryLeaks(omp, "OmpUsageSpy");
  return { sut, omp };
}
