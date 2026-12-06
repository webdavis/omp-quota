import type { Wait } from "./reading.ts";

export interface Recorder {
  sampleContext(): void;
  sampleUsage(): Promise<boolean>;
  openWait(key: string, wait: Wait): void;
  closeWait(key: string): void;
  view(agentId: string | undefined): void;
}
