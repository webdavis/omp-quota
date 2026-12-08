import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import type { ResolvedSettings } from "./settings/resolved-settings.ts";
import { AttentionStatusPart } from "./attention/attention-status-part.ts";
import { ChangedOnlyStatusSurface } from "./status/changed-only-status-surface.ts";
import { ChipLifecycle } from "./lifecycle/chip-lifecycle.ts";
import { ChipRefresher } from "./status/chip-refresher.ts";
import { ContextStatusPart } from "./context/context-status-part.ts";
import { OmpPluginSettingsStore } from "./settings/omp-plugin-settings-store.ts";
import { OmpSettings } from "./settings/omp-settings.ts";
import { OmpStatusSurface } from "./status/omp-status-surface.ts";
import { OmpTerminalWidth } from "./status/omp-terminal-width.ts";
import { ProcessPane } from "./status/process-pane.ts";
import type { Room } from "./status/room.ts";
import { OmpStatusLineRoom } from "./status/omp-status-line-room.ts";
import { OmpReportSurface } from "./report/omp-report-surface.ts";
import { QuotaReport } from "./report/quota-report.ts";
import type { ButtonActions } from "./report/buttons/button-actions.ts";
import { ButtonReportSurface } from "./report/buttons/button-report-surface.ts";
import { OmpButtonActions } from "./report/buttons/omp-button-actions.ts";
import { OmpReplies } from "./report/buttons/omp-replies.ts";
import { LINK_SCHEME } from "./report/buttons/report-links.ts";
import { paintedWith } from "./status/painted-piece.ts";
import { ReadingsStore } from "./readings/readings-store.ts";
import { SystemClock } from "./readings/system-clock.ts";
import { UsageStatusPart } from "./usage/usage-status-part.ts";
import { type ContextModel, type ContextSource, OmpContextReader } from "./context/omp-context-reader.ts";
import { OmpUsageReader } from "./usage/omp-usage-reader.ts";
import { OmpCompactionCeiling } from "./context/omp-compaction-ceiling.ts";
import { OmpAgentSessions } from "./context/omp-agent-sessions.ts";

type Omp = Pick<ExtensionAPI, "on" | "registerCommand" | "registerLinkScheme" | "registerAssistantTextRenderer">;

export interface OmpInternals {
  ceilingPercentOf(model: ContextModel): number | null;
  agent(agentId: string): ContextSource | undefined;
  statusLineRoom: Room;
  buttonActions: ButtonActions;
}

export function quotaWith(
  omp: Omp,
  settings: ResolvedSettings,
  internals: OmpInternals,
  output: { columns?: number },
): void {
  const context = () => lifecycle.context();
  const clock = new SystemClock();
  const surface = new ChangedOnlyStatusSurface(new OmpStatusSurface(() => context().ui));
  const store = new ReadingsStore(
    new OmpContextReader({ main: context, ...internals }, clock),
    new OmpUsageReader(context),
    clock,
    surface,
  );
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
    internals.statusLineRoom,
  );
  const lifecycle = new ChipLifecycle(store, refresher, surface, settings.notices, clock);
  lifecycle.attach(omp);

  const report = new QuotaReport(store, clock, { points, timeZone: undefined });
  const replies = new OmpReplies(() => context());
  const buttons = new ButtonReportSurface(
    new OmpReportSurface(() => context().ui),
    replies,
    (piece) => paintedWith(context().ui.theme, piece),
    internals.buttonActions,
  );
  omp.registerLinkScheme(LINK_SCHEME);
  omp.registerAssistantTextRenderer((block) => replies.drawn(block));
  omp.on("link_activate", ({ url }) => buttons.activate(url));
  omp.registerCommand("quota", {
    description: "Show what omp-quota last read: context, usage and the last read errors",
    handler: async () => buttons.print(report.lines()),
  });
}

export default async function quota(omp: ExtensionAPI): Promise<void> {
  const settings = await new OmpSettings(new OmpPluginSettingsStore()).resolve(process.cwd());
  const { getSessionCompactionBoundaries } = await import("@oh-my-pi/pi-coding-agent/session/context-usage-runtime");
  const { AgentRegistry } = await import("@oh-my-pi/pi-coding-agent/registry/agent-registry");
  const { isLocalAgentSession } = await import("@oh-my-pi/pi-coding-agent/session/agent-session-handle");
  const { activeTerminalDriver } = await import("@oh-my-pi/pi-tui/driver/session");
  const painters = await import("@oh-my-pi/pi-tui/term/paint");
  const { copyToClipboard } = await import("@oh-my-pi/pi-coding-agent/utils/clipboard");
  const { openPath } = await import("@oh-my-pi/pi-coding-agent/utils/open");
  quotaWith(
    omp,
    settings,
    {
      ceilingPercentOf: new OmpCompactionCeiling(getSessionCompactionBoundaries, omp.pi.settings).percentOf,
      agent: new OmpAgentSessions(() => AgentRegistry.global(), isLocalAgentSession).sessionOf,
      statusLineRoom: new OmpStatusLineRoom(painters),
      buttonActions: new OmpButtonActions(copyToClipboard, openPath),
    },
    new OmpTerminalWidth(activeTerminalDriver, process.stdout),
  );
}
