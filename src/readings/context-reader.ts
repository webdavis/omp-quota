import type { ContextReading } from "./reading.ts";

export interface ContextReader {
  read(agentId: string | undefined): ContextReading | undefined;
}
