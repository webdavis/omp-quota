import type { ExtensionContext } from "@oh-my-pi/pi-coding-agent";
import type { AgentRegistryApi } from "@oh-my-pi/pi-coding-agent/registry/agent-registry";
import type { AgentSession } from "@oh-my-pi/pi-coding-agent/session/agent-session";
import type { ContextSource } from "../../src/context/omp-context-reader.ts";
import type { OmpUsageContext } from "../../src/usage/omp-usage-reader.ts";

export function ompStillGivesWhatTheReadersNarrowItTo(
  context: ExtensionContext,
  registry: AgentRegistryApi,
  localSession: AgentSession,
) {
  const usage: OmpUsageContext = context;
  const main: ContextSource = context;
  const agent: ContextSource = localSession;
  const registered = registry.get("0-Explore")?.session;
  return { usage, main, agent, registered };
}
