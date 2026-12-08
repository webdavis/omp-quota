import type { UsageWindow } from "../readings/reading.ts";
import type { Snapshot } from "../status/status-part.ts";
import { type SharePoints, shareFigureOf } from "../status/share-figure.ts";
import type { StatusPart } from "../status/status-part.ts";
import { joinedWithDots } from "../status/piece-runs.ts";
import type { StatusPiece } from "../status/status-piece.ts";
import { showsOf, type TierShows } from "../status/width-tier.ts";
import { usageBarOf } from "../report/usage-bar.ts";
import { accountLabelOf } from "./account-label.ts";
import { countdownTo } from "./countdown.ts";
import { paceOf } from "./pace.ts";
import { isStale } from "./staleness.ts";

const A_DAY = 86_400_000;
const BAR_CELLS = 5;
const RESET_ICON = "\uf1da";

export interface ShowPoints {
  showLongWindowsAt: number;
  showShortWindowsAt: number;
}

export class UsageStatusPart implements StatusPart {
  constructor(private readonly points: SharePoints & ShowPoints) {}

  render({ usage, now, tier }: Snapshot): StatusPiece[] {
    const shows = showsOf(tier);
    const account = usage?.accounts.find(({ inUse }) => inUse);
    if (!usage || !account || !shows.usage) return [];
    const stale = isStale(now, usage.readAt);
    const shown = theTwoNearestTheirLimit(
      account.windows.filter((window) => !hasResetSince(usage.readAt, window, now) && this.isPastItsShowPoint(window)),
    );
    const figures = shown.map((window, index) => {
      const figure = shareFigureOf(window.usedFraction * 100, this.points);
      const piece: StatusPiece = {
        text: `${labelOf(window, shows)} ${shows.namesBarsAndPace ? `${usageBarOf(window.usedFraction, BAR_CELLS)} ` : ""}${figure.text}`,
        tone: stale ? "dim" : figure.tone,
      };
      const sharesTheNextReset = shown[index + 1]?.resetsAt === window.resetsAt;
      const countdown =
        !shows.countdown || sharesTheNextReset || window.resetsAt === undefined
          ? undefined
          : countdownTo(window.resetsAt, now);
      const pace = shows.namesBarsAndPace ? paceOf(window, now) : undefined;
      const reset: StatusPiece[] = countdown ? [{ text: `${RESET_ICON} ${countdown}`, tone: "dim" }] : [];
      return [piece, ...(pace ? [pace] : []), ...reset];
    });
    const body = joinedWithDots(figures);
    return body.length > 0 ? [...accountLabelOf(account, shows), ...body] : [];
  }

  private isPastItsShowPoint(window: UsageWindow): boolean {
    const showAt =
      window.durationMilliseconds >= A_DAY ? this.points.showLongWindowsAt : this.points.showShortWindowsAt;
    return window.usedFraction * 100 >= showAt;
  }
}

function labelOf(window: UsageWindow, shows: TierShows): string {
  if (!window.tier) return window.id;
  const initial = window.tier[0].toUpperCase();
  return shows.namesBarsAndPace ? initial + window.tier.slice(1) : initial;
}

function theTwoNearestTheirLimit(windows: UsageWindow[]): UsageWindow[] {
  const nearest = [...windows].sort((a, b) => b.usedFraction - a.usedFraction).slice(0, 2);
  return windows.filter((window) => nearest.includes(window));
}

function hasResetSince(readAt: number, window: UsageWindow, now: number): boolean {
  return window.resetsAt !== undefined && readAt < window.resetsAt && window.resetsAt <= now;
}
