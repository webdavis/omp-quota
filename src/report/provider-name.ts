const NAMES: Record<string, string> = { anthropic: "claude", "openai-codex": "codex" };

export function providerNameOf(provider: string): string {
  return NAMES[provider] ?? provider;
}
