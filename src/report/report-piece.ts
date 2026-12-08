import type { StatusPiece } from "../status/status-piece.ts";

export type ReportButton = { copies: string } | { opens: string };

export interface ReportPiece extends StatusPiece {
  button?: ReportButton;
}
