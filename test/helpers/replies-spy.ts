import type { Attachment, Replies } from "../../src/report/buttons/replies.ts";

export class RepliesSpy implements Replies {
  messages: { attach: string }[] = [];
  attachment: Attachment = "under the last entry";

  attach(markdown: string): Attachment {
    this.messages.push({ attach: markdown });
    return this.attachment;
  }
}
