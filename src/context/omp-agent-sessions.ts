import type { ContextSource } from "./omp-context-reader.ts";

interface AgentRegistry<Session> {
  get(agentId: string): { session?: Session | null } | undefined;
}

export class OmpAgentSessions<Session> {
  constructor(
    private readonly registry: () => AgentRegistry<Session>,
    private readonly isLocal: (session: Session) => session is Session & ContextSource,
  ) {}

  readonly sessionOf = (agentId: string): ContextSource | undefined => {
    const session = this.registry().get(agentId)?.session;
    return session && this.isLocal(session) ? session : undefined;
  };
}
