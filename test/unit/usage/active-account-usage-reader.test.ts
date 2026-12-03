import { expect, test } from "bun:test";
import { ActiveAccountUsageReader } from "../../../src/usage/active-account-usage-reader.ts";
import { aLongWindow } from "../../helpers/a-snapshot.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { AccountsStub, UsageReportsStub } from "../../helpers/usage-reports-stub.ts";

const FIRST = [aLongWindow({ usedFraction: 0.4 })];
const SECOND = [aLongWindow({ usedFraction: 0.7 })];

test("gives the report of the account in use", async () => {
  const { sut, reports, accounts } = makeSUT();
  reports.reports = [
    { credentialId: 1, windows: FIRST },
    { credentialId: 2, windows: SECOND },
  ];
  accounts.accounts = [
    { credentialId: 1, active: false },
    { credentialId: 2, active: true },
  ];

  expect(await sut.read()).toEqual(SECOND);
});

test("gives the only account's report before any request marks it in use", async () => {
  const { sut, reports, accounts } = makeSUT();
  reports.reports = [{ credentialId: 1, windows: FIRST }];
  accounts.accounts = [{ credentialId: 1, active: false }];

  expect(await sut.read()).toEqual(FIRST);
});

test("gives no report while several accounts are logged in and none is in use", async () => {
  const { sut, reports, accounts } = makeSUT();
  reports.reports = [
    { credentialId: 1, windows: FIRST },
    { credentialId: 2, windows: SECOND },
  ];
  accounts.accounts = [
    { credentialId: 1, active: false },
    { credentialId: 2, active: false },
  ];

  expect(await sut.read()).toBeUndefined();
});

test("gives the only report when the provider has no logged-in account", async () => {
  const { sut, reports } = makeSUT();
  reports.reports = [{ windows: FIRST }];

  expect(await sut.read()).toEqual(FIRST);
});

function makeSUT() {
  const reports = new UsageReportsStub();
  const accounts = new AccountsStub();
  const sut = new ActiveAccountUsageReader(reports, accounts);
  trackForMemoryLeaks(sut, "ActiveAccountUsageReader");
  trackForMemoryLeaks(reports, "UsageReportsStub");
  trackForMemoryLeaks(accounts, "AccountsStub");
  return { sut, reports, accounts };
}
