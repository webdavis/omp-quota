import type { StatusPiece } from "./status-piece.ts";
import type { StatusSurface } from "./status-surface.ts";

export class ChangedOnlyStatusSurface implements StatusSurface {
  private shown: string | undefined;

  constructor(private readonly inner: StatusSurface) {}

  show(pieces: StatusPiece[]): void {
    const key = JSON.stringify(pieces);
    if (key === this.shown) return;
    this.shown = key;
    this.inner.show(pieces);
  }

  clear(): void {
    this.inner.clear();
  }

  warn(message: string): void {
    this.inner.warn(message);
  }
}
