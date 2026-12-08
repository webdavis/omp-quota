import type { ReportButton } from "../report-piece.ts";
import { LINK_SCHEME } from "./reply-markdown.ts";

const OUR_LINK = new RegExp(`^${LINK_SCHEME}:(?:copy|open)/(\\d+)$`);

export function buttonOfLink(url: string, buttons: readonly ReportButton[]): ReportButton | undefined {
  const [, place] = OUR_LINK.exec(url) ?? [];
  return place === undefined ? undefined : buttons[Number(place)];
}
