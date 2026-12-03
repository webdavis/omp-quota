export function isActingCopy(agentKind: "main" | "sub", _hasUI: boolean): boolean {
  return agentKind === "main";
}
