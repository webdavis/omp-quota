import type { UsageWindow } from "../readings/reading.ts";

export interface AccountWindows {
  credentialId?: number;
  windows: UsageWindow[];
}

export interface UsageReports {
  read(): Promise<AccountWindows[]>;
}
