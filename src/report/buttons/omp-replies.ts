import type { Attachment, Replies } from "./replies.ts";

export interface ReplyBlock {
  message: { timestamp: number; content: { type: string }[] };
  contentIndex: number;
  text: string;
  streaming: boolean;
}

export interface SessionEntry {
  type: string;
  message?: { role: string; timestamp: number };
}

interface ReplyContext {
  ui: { rerenderMessage(reply: number): void };
  sessionManager: { getLeafEntry(): SessionEntry | undefined };
}

export class OmpReplies implements Replies {
  private latestReply: number | undefined;
  private attached: { reply: number; markdown: string } | undefined;

  constructor(private readonly current: () => ReplyContext | undefined) {}

  attach(markdown: string): Attachment {
    const context = this.current();
    if (this.latestReply === undefined || !context) return "nowhere";
    this.attached = { reply: this.latestReply, markdown };
    context.ui.rerenderMessage(this.latestReply);
    const last = context.sessionManager.getLeafEntry()?.message;
    return last?.role === "assistant" && last.timestamp === this.latestReply
      ? "under the last entry"
      : "above later entries";
  }

  drawn(block: ReplyBlock): string | undefined {
    this.latestReply = block.message.timestamp;
    if (
      block.streaming ||
      this.attached?.reply !== block.message.timestamp ||
      block.contentIndex < block.message.content.findLastIndex((part) => part.type === "text")
    )
      return undefined;
    return `${block.text}\n\n---\n\n${this.attached.markdown}`;
  }
}
