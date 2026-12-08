import type { Replies } from "../../src/report/buttons/replies.ts";

export class RepliesSpy implements Replies {
  messages: { attach: string }[] = [];
  seenAtTheBottom = true;

  attach(markdown: string, otherwise: () => void): void {
    this.messages.push({ attach: markdown });
    if (!this.seenAtTheBottom) otherwise();
  }
}
