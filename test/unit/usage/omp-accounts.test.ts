import { expect, test } from "bun:test";
import { OmpAccounts } from "../../../src/usage/omp-accounts.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("lists the provider's accounts for this session, with the one in use marked", () => {
  const asked: unknown[] = [];
  const sut = new OmpAccounts(() => ({
    model: { provider: "anthropic" },
    sessionManager: { getSessionId: () => "session-1" },
    modelRegistry: {
      authStorage: {
        oauth: {
          accounts: (provider: string, sessionId?: string) => {
            asked.push([provider, sessionId]);
            return [{ credentialId: 2, active: true, position: 0 } as never];
          },
        },
      },
    },
  }));
  trackForMemoryLeaks(sut, "OmpAccounts");

  expect([sut.list(), asked]).toEqual([[{ credentialId: 2, active: true }], [["anthropic", "session-1"]]]);
});
