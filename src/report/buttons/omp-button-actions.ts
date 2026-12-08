import type { ButtonActions } from "./button-actions.ts";

export class OmpButtonActions implements ButtonActions {
  constructor(
    private readonly copyToClipboard: (text: string) => Promise<void>,
    private readonly openPath: (url: string) => void,
  ) {}

  copy(text: string): void {
    void this.copyToClipboard(text);
  }

  open(url: string): void {
    this.openPath(url);
  }
}
