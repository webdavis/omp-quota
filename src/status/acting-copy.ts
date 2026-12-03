export function isActingCopy(agentKind: "main" | "sub", hasUI: boolean): boolean {
  return agentKind === "main" && hasUI;
}
