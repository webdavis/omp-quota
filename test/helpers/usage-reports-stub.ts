import type { Account, Accounts } from "../../src/usage/accounts.ts";
import type { AccountWindows, UsageReports } from "../../src/usage/usage-reports.ts";

export class UsageReportsStub implements UsageReports {
  reports: AccountWindows[] = [];

  async read(): Promise<AccountWindows[]> {
    return this.reports;
  }
}

export class AccountsStub implements Accounts {
  accounts: Account[] = [];

  list(): Account[] {
    return this.accounts;
  }
}
