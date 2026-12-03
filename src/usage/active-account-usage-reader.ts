import type { UsageReader } from "../readings/usage-reader.ts";
import type { UsageWindow } from "../readings/snapshot.ts";
import type { Accounts } from "./accounts.ts";
import type { UsageReports } from "./usage-reports.ts";

export class ActiveAccountUsageReader implements UsageReader {
  constructor(
    private readonly reports: UsageReports,
    private readonly accounts: Accounts,
  ) {}

  async read(): Promise<UsageWindow[] | undefined> {
    const accounts = this.accounts.list();
    const account = accounts.find((candidate) => candidate.active) ?? (accounts.length === 1 ? accounts[0] : undefined);
    const reports = await this.reports.read();
    return reports.find((report) => report.credentialId === account?.credentialId)?.windows;
  }
}
