import type { Attachment, Replies } from "./replies.ts";

export interface ReplyBlock {
  message: { timestamp: number; content: { type: string }[] };
  contentIndex: number;
  text: string;
  streaming: boolean;
}

interface RedrawingUI {
  rerenderMessage(reply: number): void;
}

export class OmpReplies implements Replies {
  private latestReply: number | undefined;
  private attached: { reply: number; markdown: string } | undefined;

  constructor(private readonly currentUI: () => RedrawingUI | undefined) {}

  attach(markdown: string): Attachment {
    const ui = this.currentUI();
    if (this.latestReply === undefined || !ui) return "nowhere";
    this.attached = { reply: this.latestReply, markdown };
    ui.rerenderMessage(this.latestReply);
    return "under the last entry";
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
