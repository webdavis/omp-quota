export interface ContextReading {
  tokens: number;
  percentOfWindow: number;
  ceilingPercentOfWindow: number | "off" | "unreadable";
  longContextThreshold?: number;
}

export interface UsageWindow {
  id: string;
  tier?: string;
  durationMilliseconds: number;
  usedFraction: number;
  resetsAt?: number;
}

export interface UsageReading {
  readAt: number;
  windows: UsageWindow[];
}

export type Wait =
  { kind: "approval" | "plan review"; since: number } | { kind: "retry"; attempt: number; maxAttempts: number };

export interface Snapshot {
  now: number;
  columns: number;
  context?: ContextReading;
  usage?: UsageReading;
  waits: Wait[];
}

export interface UsageError {
  message: string;
  at: number;
}
