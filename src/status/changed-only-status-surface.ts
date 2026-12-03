import type { StatusPiece } from "./status-piece.ts";
import type { StatusSurface } from "./status-surface.ts";

export class ChangedOnlyStatusSurface implements StatusSurface {
  constructor(private readonly inner: StatusSurface) {}

  show(pieces: StatusPiece[]): void {
    this.inner.show(pieces);
  }

  clear(): void {
    this.inner.clear();
  }

  warn(message: string): void {
    this.inner.warn(message);
  }
}
