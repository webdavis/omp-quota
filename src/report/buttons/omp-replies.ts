import type { Replies } from "./replies.ts";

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
  private latestReply = 0;
  private attached: string | undefined;

  constructor(private readonly currentUI: () => RedrawingUI | undefined) {}

  attach(markdown: string): boolean {
    this.attached = markdown;
    this.currentUI()?.rerenderMessage(this.latestReply);
    return true;
  }

  drawn(block: ReplyBlock): string | undefined {
    this.latestReply = block.message.timestamp;
    return this.attached === undefined ? undefined : `${block.text}\n\n---\n\n${this.attached}`;
  }
}
