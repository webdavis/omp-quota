import type { UsageReader } from "../../src/readings/usage-reader.ts";
import type { UsageWindow } from "../../src/readings/snapshot.ts";

export class UsageReaderSpy implements UsageReader {
  messages: "read"[] = [];
  windows: UsageWindow[] | undefined = [];
  failure: Error | undefined;

  async read(): Promise<UsageWindow[] | undefined> {
    this.messages.push("read");
    if (this.failure) throw this.failure;
    return this.windows;
  }
}
