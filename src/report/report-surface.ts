import type { StatusPiece } from "../status/status-piece.ts";

export interface ReportSurface {
  print(lines: StatusPiece[][]): void;
}
