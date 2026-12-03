import type { ContextReading } from "./snapshot.ts";

export interface ContextReader {
  read(agentId: string | undefined): ContextReading | undefined;
}
