import type { Snapshot, Wait } from "../readings/snapshot.ts";
import type { StatusPart } from "../status/status-part.ts";
import type { StatusPiece } from "../status/status-piece.ts";

export class AttentionStatusPart implements StatusPart {
  render({ waits, now }: Snapshot): StatusPiece[] {
    const retry = waits.find(isRetry);
    if (retry) return [{ text: `↻ ${retry.attempt}/${retry.maxAttempts}`, tone: "warning" }];
    const owner = waits.find(isOnTheOwner);
    if (owner) return [{ text: `? ${Math.floor((now - owner.since) / 60_000)}m`, tone: "warning" }];
    return [];
  }
}

type OwnerWait = Extract<Wait, { since: number }>;

function isOnTheOwner(w: Wait): w is OwnerWait {
  return w.kind !== "retry";
}

type Retry = Exclude<Wait, OwnerWait>;

function isRetry(w: Wait): w is Retry {
  return w.kind === "retry";
}
