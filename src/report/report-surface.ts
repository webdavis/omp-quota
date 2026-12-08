import type { ReportPiece } from "./report-piece.ts";

export interface ReportSurface {
  print(lines: ReportPiece[][]): void;
}
