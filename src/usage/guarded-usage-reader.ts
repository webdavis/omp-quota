import type { UsageReader } from "../readings/usage-reader.ts";
import type { UsageWindow } from "../readings/snapshot.ts";
import type { StatusSurface } from "../status/status-surface.ts";

export class GuardedUsageReader implements UsageReader {
  constructor(
    private readonly inner: UsageReader,
    private readonly surface: StatusSurface,
  ) {}

  async read(): Promise<UsageWindow[] | undefined> {
    return this.inner.read();
  }
}
