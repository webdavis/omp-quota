import type { StatusPiece } from "./status-piece.ts";
import type { StatusSurface } from "./status-surface.ts";

export class ChangedOnlyStatusSurface implements StatusSurface {
  private shown: string | undefined;
  private readonly warned = new Set<string>();

  constructor(private readonly inner: StatusSurface) {}

  show(pieces: StatusPiece[]): void {
    const key = JSON.stringify(pieces);
    if (key === this.shown) return;
    this.shown = key;
    this.inner.show(pieces);
  }

  clear(): void {
    if (this.shown === undefined) return;
    this.shown = undefined;
    this.inner.clear();
  }

  warn(message: string): void {
    if (this.warned.has(message)) return;
    this.warned.add(message);
    this.inner.warn(message);
  }
}
