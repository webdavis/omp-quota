import type { ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import { type PieceTheme, paintedWith } from "../status/painted-piece.ts";
import type { StatusPiece } from "../status/status-piece.ts";
import type { ReportSurface } from "./report-surface.ts";

type ReportUI = Pick<ExtensionUIContext, "notify"> & { theme: PieceTheme };

export class OmpReportSurface implements ReportSurface {
  constructor(private readonly currentUI: () => ReportUI) {}

  print(lines: StatusPiece[][]): void {
    const ui = this.currentUI();
    const painted = lines.map((line) => line.map((piece) => paintedWith(ui.theme, piece)).join(""));
    ui.notify(painted.join("\n"), "info");
  }
}
