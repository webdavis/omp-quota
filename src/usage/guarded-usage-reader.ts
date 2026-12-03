import type { UsageReader } from "../readings/usage-reader.ts";
import type { UsageWindow } from "../readings/snapshot.ts";
import type { StatusSurface } from "../status/status-surface.ts";

export class GuardedUsageReader implements UsageReader {
  constructor(
    private readonly inner: UsageReader,
    private readonly surface: StatusSurface,
  ) {}

  async read(): Promise<UsageWindow[] | undefined> {
    try {
      return await this.inner.read();
    } catch (error) {
      this.surface.warn(`omp-quota: couldn't read usage: ${error instanceof Error ? error.message : error}`);
      throw error;
    }
  }
}
