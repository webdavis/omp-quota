import type { ButtonActions } from "../../src/report/buttons/button-actions.ts";

export class ButtonActionsSpy implements ButtonActions {
  messages: ({ copy: string } | { open: string })[] = [];

  copy(text: string): void {
    this.messages.push({ copy: text });
  }

  open(url: string): void {
    this.messages.push({ open: url });
  }
}
