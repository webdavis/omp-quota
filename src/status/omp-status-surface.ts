import type { ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import { type PieceTheme, paintedWith } from "./painted-piece.ts";
import { PIECE_GAP } from "./piece-runs.ts";
import type { StatusPiece } from "./status-piece.ts";
import type { StatusSurface } from "./status-surface.ts";

const KEY = "omp-quota";

type StatusUI = Pick<ExtensionUIContext, "setStatus" | "notify"> & { theme: PieceTheme };

export class OmpStatusSurface implements StatusSurface {
  constructor(private readonly currentUI: () => StatusUI) {}

  show(pieces: StatusPiece[]): void {
    const ui = this.currentUI();
    ui.setStatus(KEY, pieces.map((piece) => paintedWith(ui.theme, piece)).join(PIECE_GAP));
  }

  clear(): void {
    this.currentUI().setStatus(KEY, undefined);
  }

  warn(message: string): void {
    this.currentUI().notify(message, "warning");
  }
}
