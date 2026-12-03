import { expect, test } from "bun:test";
import { quotaWith } from "../../src/quota.ts";
import { type ResolvedSettings, resolvedSettingsOf } from "../../src/settings/resolved-settings.ts";
import { OmpSpy } from "../helpers/omp-spy.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";

test("shows the context share after a turn", async () => {
  const { omp } = makeSUT();

  await omp.emit("turn_end");

  expect(omp.statuses).toEqual(["ctx 34%"]);
});

function makeSUT(settings: Partial<ResolvedSettings> = {}) {
  const omp = new OmpSpy();
  quotaWith(
    omp as never,
    { ...resolvedSettingsOf({}), ...settings },
    { ceilingPercentOf: () => 50, agent: () => undefined },
    { columns: 200 },
  );
  trackForMemoryLeaks(omp, "OmpSpy");
  return { omp };
}
