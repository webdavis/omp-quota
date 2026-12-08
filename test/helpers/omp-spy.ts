import type { OmpUsageReport } from "../../src/usage/omp-usage-reader.ts";

type Handler = (event: never, ctx: never) => unknown;

export class OmpSpy {
  statuses: (string | undefined)[] = [];
  notifications: string[] = [];
  intervals: number[] = [];
  readonly events: string[] = [];
  agentKind: "main" | "sub" = "main";
  tokens = 170_000;
  reports: OmpUsageReport[] = [];
  linkSchemes: string[] = [];
  redrawnReplies: number[] = [];
  lastEntry: { type: string; message: { role: string; timestamp: number } } | undefined;
  private replyRenderer: ((block: object) => string | undefined) | undefined;
  private readonly handlers = new Map<string, Handler>();
  private readonly commands = new Map<string, (args: string, ctx: never) => unknown>();
  private readonly pending: (() => unknown)[] = [];
  private readonly ui = {
    setStatus: (_key: string, text: string | undefined) => {
      this.statuses.push(text);
    },
    notify: (message: string) => {
      this.notifications.push(message);
    },
    rerenderMessage: (reply: number) => {
      this.redrawnReplies.push(reply);
    },
    theme: {
      fg: (_color: string, text: string) => text,
      palette: (_slot: number, text: string) => text,
      italic: (text: string) => text,
    },
  };

  on = (event: string, handler: Handler): void => {
    this.events.push(event);
    this.handlers.set(event, handler);
  };

  registerCommand = (name: string, options: { handler: (args: string, ctx: never) => unknown }): void => {
    this.commands.set(name, options.handler);
  };

  registerLinkScheme = (scheme: string): void => {
    this.linkSchemes.push(scheme);
  };

  registerAssistantTextRenderer = (renderer: (block: object) => string | undefined): void => {
    this.replyRenderer = renderer;
  };

  drawReply(text: string, timestamp = 1): string | undefined {
    this.lastEntry = { type: "message", message: { role: "assistant", timestamp } };
    return this.replyRenderer?.({
      message: { timestamp, content: [{ type: "text" }] },
      contentIndex: 0,
      text,
      streaming: false,
    });
  }

  async emit(event: string, payload: object = {}): Promise<void> {
    await this.handlers.get(event)?.({ type: event, ...payload } as never, this.context() as never);
    while (this.pending.length > 0) await this.pending.shift()!();
  }

  async runCommand(name: string): Promise<void> {
    await this.commands.get(name)!("", this.context() as never);
  }

  private context() {
    return {
      ui: this.ui,
      hasUI: true,
      agent: { kind: this.agentKind, id: "Main", name: "main" },
      model: { provider: "anthropic", contextWindow: 1_000_000 },
      getContextUsage: () => ({ tokens: this.tokens, contextWindow: 1_000_000, percent: this.tokens / 10_000 }),
      sessionManager: { getSessionId: () => "session-1", getLeafEntry: () => this.lastEntry },
      modelRegistry: {
        getProviderBaseUrl: () => undefined,
        authStorage: {
          usage: { reports: async () => this.reports },
          oauth: { accounts: () => [] },
        },
      },
      setTimeout: (run: () => unknown) => {
        this.pending.push(run);
      },
      setInterval: (_run: () => unknown, milliseconds: number) => {
        this.intervals.push(milliseconds);
      },
    };
  }
}
