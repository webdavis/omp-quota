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
    const active = accounts.find((account) => account.active);
    const reports = await this.reports.read();
    return reports.find((report) => report.credentialId === active?.credentialId)?.windows;
  }
}
