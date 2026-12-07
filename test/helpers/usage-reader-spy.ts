import type { UsageReader } from "../../src/readings/usage-reader.ts";
import type { UsageAccount } from "../../src/readings/reading.ts";

export class UsageReaderSpy implements UsageReader {
  messages: "read"[] = [];
  accounts: UsageAccount[] | undefined = [];
  failure: Error | undefined;

  async read(): Promise<UsageAccount[] | undefined> {
    this.messages.push("read");
    if (this.failure) throw this.failure;
    return this.accounts;
  }
}
