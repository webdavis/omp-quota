import type {
  AgentViewChangedEvent,
  AutoRetryStartEvent,
  ExtensionAPI,
  ExtensionContext,
  PlanReviewRequestedEvent,
  PlanReviewResolvedEvent,
  ToolApprovalRequestedEvent,
  ToolApprovalResolvedEvent,
} from "@oh-my-pi/pi-coding-agent";
import type { Clock } from "../readings/clock.ts";
import type { Recorder } from "../readings/recorder.ts";
import type { Warnings } from "../readings/warnings.ts";

const TICK = 5_000;

export class ChipLifecycle {
  private current: ExtensionContext | undefined;
  private ticking = false;

  constructor(
    private readonly recorder: Recorder,
    private readonly refresher: { refresh(): void },
    private readonly warnings: Warnings,
    private readonly notices: readonly string[],
    private readonly clock: Clock,
  ) {}

  context(): ExtensionContext {
    return this.current!;
  }

  attach(omp: Pick<ExtensionAPI, "on">): void {
    const update = () => this.update();
    omp.on("turn_end", this.acting(update));
    omp.on("session_switch", this.acting(update));
    omp.on("session_compact", this.acting(update));
    omp.on("auto_compaction_end", this.acting(update));
    omp.on(
      "session_start",
      this.acting(() => this.start()),
    );
    omp.on(
      "session_shutdown",
      this.acting(() => {
        this.ticking = false;
      }),
    );
    omp.on(
      "tool_approval_requested",
      this.acting(({ toolCallId }: ToolApprovalRequestedEvent) =>
        this.openWait(toolCallId, { kind: "approval", since: this.clock.now() }),
      ),
    );
    omp.on(
      "tool_approval_resolved",
      this.acting(({ toolCallId }: ToolApprovalResolvedEvent) => this.closeWait(toolCallId)),
    );
    omp.on(
      "plan_review_requested",
      this.acting(({ reviewId }: PlanReviewRequestedEvent) =>
        this.openWait(reviewId, { kind: "plan review", since: this.clock.now() }),
      ),
    );
    omp.on(
      "plan_review_resolved",
      this.acting(({ reviewId }: PlanReviewResolvedEvent) => this.closeWait(reviewId)),
    );
    omp.on(
      "auto_retry_start",
      this.acting(({ attempt, maxAttempts }: AutoRetryStartEvent) =>
        this.openWait("retry", { kind: "retry", attempt, maxAttempts }),
      ),
    );
    omp.on(
      "auto_retry_end",
      this.acting(() => this.closeWait("retry")),
    );
    omp.on(
      "agent_view_changed",
      this.acting(({ agentId }: AgentViewChangedEvent) => {
        this.recorder.view(agentId);
        this.update();
      }),
    );
  }

  private acting<E>(handler: (event: E) => void) {
    return (event: E, ctx: ExtensionContext): void => {
      if (ctx.agent.kind !== "main" || !ctx.hasUI) return;
      this.current = ctx;
      handler(event);
    };
  }

  private start(): void {
    for (const notice of this.notices) this.warnings.warn(notice);
    this.update();
    if (this.ticking) return;
    this.ticking = true;
    this.context().setInterval(() => this.update(), TICK);
  }

  private update(): void {
    this.recorder.sampleContext();
    this.refresher.refresh();
    this.context().setTimeout(async () => {
      if (await this.recorder.sampleUsage()) this.refresher.refresh();
    }, 0);
  }

  private openWait(...wait: Parameters<Recorder["openWait"]>): void {
    this.recorder.openWait(...wait);
    this.refresher.refresh();
  }

  private closeWait(key: string): void {
    this.recorder.closeWait(key);
    this.refresher.refresh();
  }
}
