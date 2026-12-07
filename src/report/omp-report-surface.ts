import type { ExtensionTheme, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import type { StatusPiece } from "../status/status-piece.ts";
import type { ReportSurface } from "./report-surface.ts";

type ReportUI = Pick<ExtensionUIContext, "notify"> & { theme: Pick<ExtensionTheme, "fg"> };

export class OmpReportSurface implements ReportSurface {
  constructor(private readonly currentUI: () => ReportUI) {}

  print(lines: StatusPiece[][]): void {
    const ui = this.currentUI();
    const painted = lines.map((line) => line.map(({ text, tone }) => (tone ? ui.theme.fg(tone, text) : text)).join(""));
    ui.notify(painted.join("\n"), "info");
  }
}
