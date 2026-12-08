import type { ReportPiece } from "../../src/report/report-piece.ts";
import type { ReportSurface } from "../../src/report/report-surface.ts";

export class ReportSurfaceSpy implements ReportSurface {
  messages: { print: ReportPiece[][] }[] = [];

  print(lines: ReportPiece[][]): void {
    this.messages.push({ print: lines });
  }
}
