import type { Account, Accounts } from "./accounts.ts";

export interface OmpAccountsContext {
  model: { provider: string } | undefined;
  sessionManager: { getSessionId(): string };
  modelRegistry: {
    authStorage: { oauth: { accounts(provider: string, sessionId?: string): Account[] } };
  };
}

export class OmpAccounts implements Accounts {
  constructor(private readonly current: () => OmpAccountsContext) {}

  list(): Account[] {
    const { model, sessionManager, modelRegistry } = this.current();
    if (!model) return [];
    return modelRegistry.authStorage.oauth
      .accounts(model.provider, sessionManager.getSessionId())
      .map(({ credentialId, active }) => ({ credentialId, active }));
  }
}
