import { expect, test } from "bun:test";
import { OmpUsageReader } from "../../../src/usage/omp-usage-reader.ts";
import { aLimit, aReport, OmpUsageSpy } from "../../helpers/omp-usage-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

const FIRST = aReport({
  metadata: { credentialId: 1 },
  limits: [aLimit({ amount: { usedFraction: 0.4, unit: "percent" } })],
});
const SECOND = aReport({
  metadata: { credentialId: 2 },
  limits: [aLimit({ amount: { usedFraction: 0.7, unit: "percent" } })],
});

test("asks omp for this session's accounts and for usage limited to no provider, with a base address", async () => {
  const { sut, omp } = makeSUT();

  await sut.read();

  expect(omp.messages).toEqual([
    { accounts: ["anthropic", "session-1"] },
    { reports: { limitedTo: {}, baseUrl: "https://anthropic.example" } },
  ]);
});

test("reads nothing without a model", async () => {
  const { sut, omp } = makeSUT();
  omp.model = undefined;

  expect([await sut.read(), omp.messages]).toEqual([undefined, []]);
});

test("turns the usage limits of the only report into the windows of the account in use", async () => {
  const { sut, omp } = makeSUT();
  omp.reports = [
    aReport({
      limits: [aLimit(), aLimit({ scope: { provider: "anthropic", tier: "fable" } }), aLimit({ window: undefined })],
    }),
  ];

  expect(await sut.read()).toEqual([
    {
      provider: "anthropic",
      inUse: true,
      windows: [
        { id: "7d", durationMilliseconds: 604_800_000, usedFraction: 0.45, resetsAt: 1_000 },
        { id: "7d", tier: "fable", durationMilliseconds: 604_800_000, usedFraction: 0.45, resetsAt: 1_000 },
      ],
    },
  ]);
});

test("gives the report of the account in use", async () => {
  const { sut, omp } = makeSUT();
  omp.reports = [FIRST, SECOND];
  omp.accounts = [
    { credentialId: 1, active: false },
    { credentialId: 2, active: true },
  ];

  expect((await sut.read())?.find(({ inUse }) => inUse)?.windows[0]?.usedFraction).toBe(0.7);
});

test("gives the only account's report before any request marks it in use", async () => {
  const { sut, omp } = makeSUT();
  omp.reports = [FIRST];
  omp.accounts = [{ credentialId: 1, active: false }];

  expect((await sut.read())?.[0]?.windows[0]?.usedFraction).toBe(0.4);
});

test("marks no account as in use while several are logged in and none is in use", async () => {
  const { sut, omp } = makeSUT();
  omp.reports = [FIRST, SECOND];
  omp.accounts = [
    { credentialId: 1, active: false },
    { credentialId: 2, active: false },
  ];

  expect((await sut.read())?.map(({ inUse }) => inUse)).toEqual([false, false]);
});

test("gives every logged-in account, and marks only this session's as in use", async () => {
  const { sut, omp } = makeSUT();
  omp.reports = [FIRST, aReport({ provider: "openai-codex", metadata: { credentialId: 2 } })];
  omp.accounts = [{ credentialId: 1, active: true }];

  expect((await sut.read())?.map(({ provider, inUse }) => ({ provider, inUse }))).toEqual([
    { provider: "anthropic", inUse: true },
    { provider: "openai-codex", inUse: false },
  ]);
});

test("gives a Claude account's plan and email", async () => {
  const { sut, omp } = makeSUT();
  omp.reports = [aReport({ metadata: { subscriptionPlan: "Max 20x", email: "owner@example.com" } })];

  expect((await sut.read())?.[0]).toMatchObject({ plan: "Max 20x", email: "owner@example.com" });
});

test("gives a Codex account's plan", async () => {
  const { sut, omp } = makeSUT();
  omp.reports = [aReport({ provider: "openai-codex", metadata: { planType: "pro" } })];

  expect((await sut.read())?.[0]?.plan).toBe("pro");
});

function makeSUT() {
  const omp = new OmpUsageSpy();
  const sut = new OmpUsageReader(() => omp);
  trackForMemoryLeaks(sut, "OmpUsageReader");
  trackForMemoryLeaks(omp, "OmpUsageSpy");
  return { sut, omp };
}
