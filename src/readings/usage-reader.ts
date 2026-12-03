import type { UsageWindow } from "./snapshot.ts";

export interface UsageReader {
  read(): Promise<UsageWindow[] | undefined>;
}
