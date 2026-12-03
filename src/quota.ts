import type {
  AgentViewChangedEvent,
  AutoRetryStartEvent,
  ExtensionAPI,
  ExtensionContext,
} from "@oh-my-pi/pi-coding-agent";
import type { ResolvedSettings } from "./settings/resolved-settings.ts";
import type { Wait } from "./readings/snapshot.ts";
import { ActiveAccountUsageReader } from "./usage/active-account-usage-reader.ts";
import { AttentionStatusPart } from "./attention/attention-status-part.ts";
import { ChangedOnlyStatusSurface } from "./status/changed-only-status-surface.ts";
import { ChipRefresher } from "./status/chip-refresher.ts";
import { ContextStatusPart } from "./context/context-status-part.ts";
import { GuardedContextReader } from "./context/guarded-context-reader.ts";
import { GuardedUsageReader } from "./usage/guarded-usage-reader.ts";
import { OmpAccounts, type OmpAccountsContext } from "./usage/omp-accounts.ts";
import { OmpPluginSettingsStore } from "./settings/omp-plugin-settings-store.ts";
import { OmpSettings } from "./settings/omp-settings.ts";
import { OmpStatusSurface } from "./status/omp-status-surface.ts";
import { ProcessPane } from "./status/process-pane.ts";
import { QuotaCommand } from "./command/quota-command.ts";
import { ReadingsStore } from "./readings/readings-store.ts";
import { ScheduledSampler } from "./readings/scheduled-sampler.ts";
import { SystemClock } from "./readings/system-clock.ts";
import { UsageStatusPart } from "./usage/usage-status-part.ts";
import { isActingCopy } from "./status/acting-copy.ts";
import { type ContextModel, type ContextSource, OmpContextReader } from "./context/omp-context-reader.ts";
import { type OmpUsageContext, OmpUsageReader } from "./usage/omp-usage-reader.ts";

type Omp = Pick<ExtensionAPI, "on" | "registerCommand">;
type Context = Pick<
  ExtensionContext,
  | "ui"
  | "hasUI"
  | "agent"
  | "model"
  | "getContextUsage"
  | "sessionManager"
  | "modelRegistry"
  | "setTimeout"
  | "setInterval"
>;

export interface OmpInternals {
  ceilingPercentOf(model: ContextModel): number | null;
  agent(agentId: string): ContextSource | undefined;
}

export function quotaWith(
  omp: Omp,
  settings: ResolvedSettings,
  internals: OmpInternals,
  output: { columns?: number },
): void {
  let current: Context | undefined;
  const context = (): Context => current!;
  const clock = new SystemClock();
  const store = new ReadingsStore();
  const surface = new ChangedOnlyStatusSurface(new OmpStatusSurface(() => context().ui));
  const contextReader = new GuardedContextReader(
    new OmpContextReader({ main: () => context() as ContextSource, ...internals }),
    surface,
  );
  const usageReader = new GuardedUsageReader(
    new ActiveAccountUsageReader(
      new OmpUsageReader(() => context() as unknown as OmpUsageContext),
      new OmpAccounts(() => context() as unknown as OmpAccountsContext),
    ),
    surface,
  );
  const sampler = new ScheduledSampler(contextReader, usageReader, store, clock);
  const points = { warnAt: settings.warnAt, alertAt: settings.alertAt };
  const refresher = new ChipRefresher(
    store,
    clock,
    new ProcessPane(output),
    [
      new AttentionStatusPart(),
      new ContextStatusPart(points),
      new UsageStatusPart(points, { long: settings.showLongWindowsAt, short: settings.showShortWindowsAt }),
    ],
    surface,
  );

  const acting =
    <E>(handler: (event: E) => void) =>
    (event: E, ctx: Context): void => {
      if (!isActingCopy(ctx.agent.kind, ctx.hasUI)) return;
      current = ctx;
      handler(event);
    };
  const update = () => {
    sampler.sampleContext();
    refresher.refresh();
    context().setTimeout(async () => {
      if (await sampler.sampleUsage()) refresher.refresh();
    }, 0);
  };

  omp.on("turn_end", acting(update));
  omp.on("session_switch", acting(update));
  omp.on("session_compact", acting(update));
  omp.on("auto_compaction_end", acting(update));

  let ticking = false;
  omp.on(
    "session_start",
    acting(() => {
      for (const notice of settings.notices) surface.warn(notice);
      update();
      if (ticking) return;
      ticking = true;
      context().setInterval(update, 5_000);
    }),
  );

  const waitFor = (opened: string, closed: string, key: string, wait: () => Wait) => {
    omp.on(
      opened as "turn_end",
      acting(() => (store.openWait(key, wait()), refresher.refresh())),
    );
    omp.on(
      closed as "turn_end",
      acting(() => (store.closeWait(key), refresher.refresh())),
    );
  };
  waitFor("tool_approval_requested", "tool_approval_resolved", "approval", () => ({
    kind: "approval",
    since: clock.now(),
  }));
  waitFor("plan_review_requested", "plan_review_resolved", "plan review", () => ({
    kind: "plan review",
    since: clock.now(),
  }));

  omp.on(
    "auto_retry_start",
    acting(({ attempt, maxAttempts }: AutoRetryStartEvent) => {
      store.openWait("retry", { kind: "retry", attempt, maxAttempts });
      refresher.refresh();
    }),
  );
  omp.on(
    "auto_retry_end",
    acting(() => {
      store.closeWait("retry");
      refresher.refresh();
    }),
  );

  omp.on(
    "agent_view_changed",
    acting(({ agentId }: AgentViewChangedEvent) => {
      store.view(agentId);
      update();
    }),
  );

  const command = new QuotaCommand(store, clock);
  omp.registerCommand("quota", {
    description: "Show what omp-quota last read: context, usage and the last usage error",
    handler: async (_args, ctx) => ctx.ui.notify(command.text(), "info"),
  });
}

export default async function quota(omp: ExtensionAPI): Promise<void> {
  const settings = await new OmpSettings(new OmpPluginSettingsStore()).resolve(process.cwd());
  const { getSessionCompactionBoundaries } = await import("@oh-my-pi/pi-coding-agent/session/context-usage-runtime");
  const { AgentRegistry } = await import("@oh-my-pi/pi-coding-agent/registry/agent-registry");
  const { isLocalAgentSession } = await import("@oh-my-pi/pi-coding-agent/session/agent-session-handle");
  quotaWith(
    omp,
    settings,
    {
      ceilingPercentOf: (model) =>
        getSessionCompactionBoundaries(omp.pi.settings, model.contextWindow ?? 0, model as never)?.thresholdPercent ??
        null,
      agent: (agentId) => {
        const session = AgentRegistry.global().get(agentId)?.session;
        return session && isLocalAgentSession(session) ? session : undefined;
      },
    },
    process.stdout,
  );
}
