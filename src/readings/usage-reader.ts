import type { UsageAccount } from "./reading.ts";

export interface UsageReader {
  read(): Promise<UsageAccount[] | undefined>;
}
