import type { ReportPiece } from "../report-piece.ts";
import type { ReportSurface } from "../report-surface.ts";
import type { ButtonActions } from "./button-actions.ts";
import type { Replies } from "./replies.ts";
import { ReportLinks } from "./report-links.ts";

export class ButtonReportSurface implements ReportSurface {
  private readonly links = new ReportLinks();

  constructor(
    private readonly plain: ReportSurface,
    private readonly replies: Replies,
    private readonly paint: (piece: ReportPiece) => string,
    private readonly actions: ButtonActions,
  ) {}

  print(lines: ReportPiece[][]): void {
    if (this.replies.attach(this.links.markdownOf(lines, this.paint)) !== "under the last entry")
      this.plain.print(lines);
  }

  activate(url: string): void {
    const button = this.links.buttonOf(url);
    if (!button) return;
    if ("copies" in button) this.actions.copy(button.copies);
    else this.actions.open(button.opens);
  }
}
