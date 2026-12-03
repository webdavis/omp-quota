import type { ExtensionTheme, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import type { StatusPiece } from "./status-piece.ts";
import type { StatusSurface } from "./status-surface.ts";

const KEY = "omp-quota";

type StatusUI = Pick<ExtensionUIContext, "setStatus" | "notify"> & { theme: Pick<ExtensionTheme, "fg"> };

export class OmpStatusSurface implements StatusSurface {
  constructor(private readonly currentUI: () => StatusUI) {}

  show(pieces: StatusPiece[]): void {
    this.currentUI().setStatus(KEY, pieces.map(({ text }) => text).join(" "));
  }

  clear(): void {
    this.currentUI();
  }

  warn(message: string): void {
    this.currentUI();
  }
}
