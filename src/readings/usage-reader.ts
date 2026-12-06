import type { UsageWindow } from "./reading.ts";

export interface UsageReader {
  read(): Promise<UsageWindow[] | undefined>;
}
