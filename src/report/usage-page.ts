const USAGE_PAGES: Record<string, string> = {
  anthropic: "https://claude.ai/settings/usage",
  "openai-codex": "https://chatgpt.com/settings/usage?tab=overview",
};

export function usagePageOf(provider: string): string | undefined {
  return USAGE_PAGES[provider];
}
