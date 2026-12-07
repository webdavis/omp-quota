import type { UsageLimit, UsageReport } from "@oh-my-pi/pi-ai";
import type { UsageAccount, UsageWindow } from "../readings/reading.ts";
import type { UsageReader } from "../readings/usage-reader.ts";

export type OmpUsageReport = Pick<UsageReport, "provider" | "limits" | "metadata">;

export interface OmpUsageContext {
  model: { provider: string } | undefined;
  sessionManager: { getSessionId(): string };
  modelRegistry: {
    getProviderBaseUrl?(provider: string): string | undefined;
    authStorage: {
      usage: {
        reports(options: {
          baseUrlResolver: (provider: string) => string | undefined;
        }): Promise<OmpUsageReport[] | null>;
      };
      oauth: { accounts(provider: string, sessionId?: string): { credentialId: number; active: boolean }[] };
    };
  };
}

export class OmpUsageReader implements UsageReader {
  constructor(private readonly current: () => OmpUsageContext) {}

  async read(): Promise<UsageAccount[] | undefined> {
    const { model, sessionManager, modelRegistry } = this.current();
    if (!model) return undefined;
    const accounts = modelRegistry.authStorage.oauth.accounts(model.provider, sessionManager.getSessionId());
    const account = accounts.find((candidate) => candidate.active) ?? (accounts.length === 1 ? accounts[0] : undefined);
    const reports = await modelRegistry.authStorage.usage.reports({
      baseUrlResolver: (provider) => modelRegistry.getProviderBaseUrl?.(provider),
    });
    return reports?.map((report) => ({
      provider: report.provider,
      inUse: report.provider === model.provider && report.metadata?.credentialId === account?.credentialId,
      ...identityOf(report),
      windows: report.limits.flatMap(windowOf),
    }));
  }
}

function identityOf({ metadata }: OmpUsageReport): Pick<UsageAccount, "plan" | "email"> {
  const plan = textOf(metadata?.subscriptionPlan) ?? textOf(metadata?.planType);
  const email = textOf(metadata?.email);
  return { ...(plan === undefined ? {} : { plan }), ...(email === undefined ? {} : { email }) };
}

function textOf(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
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
