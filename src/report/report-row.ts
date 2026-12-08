import type { StatusPiece } from "../status/status-piece.ts";

export interface ReportRow {
  key: string;
  value: StatusPiece[];
  opens?: string;
}
