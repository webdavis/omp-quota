import type { UsageLimit, UsageReport } from "@oh-my-pi/pi-ai";
import type { UsageWindow } from "../readings/snapshot.ts";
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
    const reports = await modelRegistry.authStorage.usage.reports({
      provider: model.provider,
      baseUrlResolver: (provider) => modelRegistry.getProviderBaseUrl?.(provider),
    });
    return (reports ?? []).map((report) => ({
      credentialId: report.metadata?.credentialId as number | undefined,
      windows: report.limits.flatMap(windowOf),
    }));
  }
}

function windowOf({ window, amount, scope }: UsageLimit): UsageWindow[] {
  if (!window || amount.usedFraction === undefined) return [];
  return [
    {
      id: window.id,
      ...(scope.tier === undefined ? {} : { tier: scope.tier }),
      durationMilliseconds: window.durationMs ?? 0,
      usedFraction: amount.usedFraction,
      ...(window.resetsAt === undefined ? {} : { resetsAt: window.resetsAt }),
    },
  ];
}
