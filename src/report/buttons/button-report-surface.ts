import type { ReportPiece } from "../report-piece.ts";
import type { ReportSurface } from "../report-surface.ts";
import type { ButtonActions } from "./button-actions.ts";
import type { Replies } from "./replies.ts";
import { replyMarkdownOf } from "./reply-markdown.ts";

export class ButtonReportSurface implements ReportSurface {
  constructor(
    private readonly plain: ReportSurface,
    private readonly replies: Replies,
    private readonly paint: (piece: ReportPiece) => string,
    private readonly actions: ButtonActions,
  ) {}

  print(lines: ReportPiece[][]): void {
    if (!this.replies.attach(replyMarkdownOf(lines, this.paint).markdown)) this.plain.print(lines);
  }
}
