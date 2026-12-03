import type { UsageWindow } from "../readings/snapshot.ts";

export interface AccountWindows {
  credentialId?: number;
  windows: UsageWindow[];
}

export interface UsageReports {
  read(): Promise<AccountWindows[]>;
}
