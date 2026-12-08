import type { Replies } from "../../src/report/buttons/replies.ts";

export class RepliesSpy implements Replies {
  messages: { attach: string }[] = [];
  hasAReply = true;

  attach(markdown: string): boolean {
    this.messages.push({ attach: markdown });
    return this.hasAReply;
  }
}
