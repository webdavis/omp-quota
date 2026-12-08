import type { ReportButton } from "../report-piece.ts";

const PLACE = /\/(\d+)$/;

export function buttonOfLink(url: string, buttons: readonly ReportButton[]): ReportButton | undefined {
  const [, place] = PLACE.exec(url) ?? [];
  return buttons[Number(place)];
}
