import type { ExtensionTheme, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import type { StatusPiece } from "./status-piece.ts";
import type { StatusSurface } from "./status-surface.ts";

const KEY = "omp-quota";

type StatusUI = Pick<ExtensionUIContext, "setStatus" | "notify"> & { theme: Pick<ExtensionTheme, "fg"> };

export class OmpStatusSurface implements StatusSurface {
  constructor(private readonly currentUI: () => StatusUI) {}

  show(pieces: StatusPiece[]): void {
    const ui = this.currentUI();
    ui.setStatus(KEY, pieces.map(({ text, tone }) => (tone ? ui.theme.fg(tone, text) : text)).join(" "));
  }

  clear(): void {
    this.currentUI().setStatus(KEY, undefined);
  }

  warn(message: string): void {
    this.currentUI().notify(message, "warning");
  }
}
