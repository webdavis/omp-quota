export interface ContextReading {
  tokens: number;
  windowTokens: number;
  percentOfWindow: number;
  ceilingPercentOfWindow: number | "off" | "unreadable";
  longContext?: { inputThreshold: number; inclusive: boolean };
}

export interface UsageWindow {
  id: string;
  tier?: string;
  durationMilliseconds: number;
  usedFraction: number;
  resetsAt?: number;
}

export interface UsageAccount {
  provider: string;
  inUse: boolean;
  plan?: string;
  email?: string;
  windows: UsageWindow[];
}

export interface UsageReading {
  readAt: number;
  accounts: UsageAccount[];
}

export type Wait =
  { kind: "approval" | "plan review"; since: number } | { kind: "retry"; attempt: number; maxAttempts: number };

export interface ReadError {
  message: string;
  at: number;
}
