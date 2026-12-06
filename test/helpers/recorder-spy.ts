import type { Recorder } from "../../src/readings/recorder.ts";
import type { Wait } from "../../src/readings/reading.ts";

export class RecorderSpy implements Recorder {
  messages: (string | object)[] = [];
  usageReadIsDue = true;

  sampleContext(): void {
    this.messages.push("sampleContext");
  }

  async sampleUsage(): Promise<boolean> {
    this.messages.push("sampleUsage");
    return this.usageReadIsDue;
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
}

export class RefresherSpy {
  constructor(private readonly log: (string | object)[]) {}

  refresh(): void {
    this.log.push("refresh");
  }
}
