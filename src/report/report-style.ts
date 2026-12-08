import type { SharePoints } from "../status/share-figure.ts";

export interface ReportStyle {
  points: SharePoints;
  timeZone: string | undefined;
}
