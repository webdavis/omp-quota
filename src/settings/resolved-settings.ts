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
  const notices: string[] = [];
  for (const name of Object.keys(DEFAULTS) as Name[]) {
    const value = stored[name];
    if (value === undefined) continue;
    if (typeof value === "number" && value >= 0 && value <= 100) resolved[name] = value;
    else notices.push(`omp-quota: ${name} must be a number from 0 to 100, so ${DEFAULTS[name]} is used.`);
  }
  return { ...resolved, notices };
}
