import type { ReportButton, ReportPiece } from "../report-piece.ts";
import type { ReportSurface } from "../report-surface.ts";
import type { ButtonActions } from "./button-actions.ts";
import { buttonOfLink } from "./link-button.ts";
import type { Replies } from "./replies.ts";
import { replyMarkdownOf } from "./reply-markdown.ts";

export class ButtonReportSurface implements ReportSurface {
  private shown: ReportButton[] = [];

  constructor(
    private readonly plain: ReportSurface,
    private readonly replies: Replies,
    private readonly paint: (piece: ReportPiece) => string,
    private readonly actions: ButtonActions,
  ) {}

  print(lines: ReportPiece[][]): void {
    const { markdown, buttons } = replyMarkdownOf(lines, this.paint);
    this.shown = buttons;
    if (this.replies.attach(markdown) !== "under the last entry") this.plain.print(lines);
  }

  activate(url: string): void {
    const button = buttonOfLink(url, this.shown);
    if (!button) return;
    if ("copies" in button) this.actions.copy(button.copies);
    else this.actions.open(button.opens);
  }
}
