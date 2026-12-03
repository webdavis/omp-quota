export interface ResolvedSettings {
  showLongWindowsAt: number;
  showShortWindowsAt: number;
  warnAt: number;
  alertAt: number;
  notices: string[];
}

const DEFAULTS = { showLongWindowsAt: 30, showShortWindowsAt: 50, warnAt: 80, alertAt: 95 };

export function resolvedSettingsOf(_stored: Record<string, unknown>): ResolvedSettings {
  return { ...DEFAULTS, notices: [] };
}
