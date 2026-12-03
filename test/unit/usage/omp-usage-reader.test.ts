import { expect, test } from "bun:test";
import { OmpUsageReader } from "../../../src/usage/omp-usage-reader.ts";
import { aLimit, OmpUsageSpy } from "../../helpers/omp-usage-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("asks omp for the active provider's usage, with its base address", async () => {
  const { sut, omp } = makeSUT();

  await sut.read();

  expect(omp.messages).toEqual([{ reports: { provider: "anthropic", baseUrl: "https://anthropic.example" } }]);
});

test("turns omp's usage limits into plain windows for each account", async () => {
  const { sut, omp } = makeSUT();
  omp.reports = [
    {
      metadata: { credentialId: 3 },
      limits: [aLimit(), aLimit({ scope: { provider: "anthropic", tier: "fable" } }), aLimit({ window: undefined })],
    },
  ];

  expect(await sut.read()).toEqual([
    {
      credentialId: 3,
      windows: [
        { id: "7d", durationMilliseconds: 604_800_000, usedFraction: 0.45, resetsAt: 1_000 },
        { id: "7d", tier: "fable", durationMilliseconds: 604_800_000, usedFraction: 0.45, resetsAt: 1_000 },
      ],
    },
  ]);
});

function makeSUT() {
  const omp = new OmpUsageSpy();
  const sut = new OmpUsageReader(() => omp);
  trackForMemoryLeaks(sut, "OmpUsageReader");
  trackForMemoryLeaks(omp, "OmpUsageSpy");
  return { sut, omp };
}
