import type { ContextReader } from "../readings/context-reader.ts";
import type { ContextReading } from "../readings/snapshot.ts";
import type { StatusSurface } from "../status/status-surface.ts";

export class GuardedContextReader implements ContextReader {
  constructor(
    private readonly inner: ContextReader,
    private readonly surface: StatusSurface,
  ) {}

  read(agentId: string | undefined): ContextReading | undefined {
    try {
      return this.inner.read(agentId);
    } catch (error) {
      this.surface.warn(`omp-quota: couldn't read the context: ${error instanceof Error ? error.message : error}`);
      return undefined;
    }
  }
}
