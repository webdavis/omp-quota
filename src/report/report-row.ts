import type { ReportPiece } from "./report-piece.ts";

export interface ReportRow {
  key: string;
  value: ReportPiece[];
  opens?: string;
}
