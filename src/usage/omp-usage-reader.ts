import type { UsageReport } from "@oh-my-pi/pi-ai";
import type { AccountWindows, UsageReports } from "./usage-reports.ts";

export interface OmpUsageContext {
  model: { provider: string } | undefined;
  modelRegistry: {
    getProviderBaseUrl?(provider: string): string | undefined;
    authStorage: {
      usage: {
        reports(options: {
          provider: string;
          baseUrlResolver: (provider: string) => string | undefined;
        }): Promise<Pick<UsageReport, "limits" | "metadata">[] | null>;
      };
    };
  };
}

export class OmpUsageReader implements UsageReports {
  constructor(private readonly current: () => OmpUsageContext) {}

  async read(): Promise<AccountWindows[]> {
    const { model, modelRegistry } = this.current();
    if (!model) return [];
    await modelRegistry.authStorage.usage.reports({
      provider: model.provider,
      baseUrlResolver: (provider) => modelRegistry.getProviderBaseUrl?.(provider),
    });
    return [];
  }
}
