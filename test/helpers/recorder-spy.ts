import type { Recorder } from "../../src/readings/recorder.ts";
import type { ContextReading, UsageError, UsageReading, Wait } from "../../src/readings/snapshot.ts";

export class RecorderSpy implements Recorder {
  messages: object[] = [];
  viewed: string | undefined;

  recordContext(reading: ContextReading | undefined): void {
    this.messages.push({ recordContext: reading });
  }

  recordUsage(reading: UsageReading): void {
    this.messages.push({ recordUsage: reading });
  }

  recordUsageError(error: UsageError): void {
    this.messages.push({ recordUsageError: error });
  }

  openWait(key: string, wait: Wait): void {
    this.messages.push({ openWait: [key, wait] });
  }

  closeWait(key: string): void {
    this.messages.push({ closeWait: key });
  }

  view(agentId: string | undefined): void {
    this.messages.push({ view: agentId });
  }

  viewedAgent(): string | undefined {
    return this.viewed;
  }
}
