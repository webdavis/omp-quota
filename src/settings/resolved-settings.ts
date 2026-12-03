export interface ResolvedSettings {
  showLongWindowsAt: number;
  showShortWindowsAt: number;
  warnAt: number;
  alertAt: number;
  notices: string[];
}

const DEFAULTS = { showLongWindowsAt: 30, showShortWindowsAt: 50, warnAt: 80, alertAt: 95 };
type Name = keyof typeof DEFAULTS;

export function resolvedSettingsOf(stored: Record<string, unknown>): ResolvedSettings {
  const resolved = { ...DEFAULTS };
  for (const name of Object.keys(DEFAULTS) as Name[]) {
    const value = stored[name];
    if (typeof value === "number") resolved[name] = value;
  }
  return { ...resolved, notices: [] };
}
