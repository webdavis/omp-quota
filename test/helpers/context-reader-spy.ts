import type { ContextReader } from "../../src/readings/context-reader.ts";
import type { ContextReading } from "../../src/readings/snapshot.ts";

export class ContextReaderSpy implements ContextReader {
  messages: { read: string | undefined }[] = [];
  reading: ContextReading | undefined;
  failure: Error | undefined;

  read(agentId: string | undefined): ContextReading | undefined {
    this.messages.push({ read: agentId });
    if (this.failure) throw this.failure;
    return this.reading;
  }
}
