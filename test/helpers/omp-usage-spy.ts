import type { UsageLimit } from "@oh-my-pi/pi-ai";
import type { OmpUsageContext, OmpUsageReport } from "../../src/usage/omp-usage-reader.ts";

export function aLimit(overrides: Partial<UsageLimit> = {}): UsageLimit {
  return {
    id: "7d",
    label: "7 Day",
    scope: { provider: "anthropic" },
    window: { id: "7d", label: "7 Day", durationMs: 604_800_000, resetsAt: 1_000 },
    amount: { usedFraction: 0.45, unit: "percent" },
    ...overrides,
  };
}

export function aReport(overrides: Partial<OmpUsageReport> = {}): OmpUsageReport {
  return { provider: "anthropic", limits: [aLimit()], ...overrides };
}

export class OmpUsageSpy implements OmpUsageContext {
  messages: object[] = [];
  reports: OmpUsageReport[] | null = [];
  accounts: { credentialId: number; active: boolean }[] = [];
  model: { provider: string } | undefined = { provider: "anthropic" };
  sessionManager = { getSessionId: () => "session-1" };
  modelRegistry: OmpUsageContext["modelRegistry"] = {
    getProviderBaseUrl: (provider) => `https://${provider}.example`,
    authStorage: {
      usage: {
        reports: async ({ baseUrlResolver, ...limitedTo }) => {
          this.messages.push({ reports: { limitedTo, baseUrl: baseUrlResolver("anthropic") } });
          return this.reports;
        },
      },
      oauth: {
        accounts: (provider, sessionId) => {
          this.messages.push({ accounts: [provider, sessionId] });
          return this.accounts;
        },
      },
    },
  };
}
