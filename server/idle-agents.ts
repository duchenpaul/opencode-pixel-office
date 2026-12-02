export const IDLE_AGENT_TTL_MS = 24 * 60 * 60 * 1000;

type IdleAgent = {
  status: string;
  idleSince?: number;
};

export const idleAgentExpiresAt = (agent: IdleAgent): number | null =>
  agent.status === "idle" && agent.idleSince !== undefined
    ? agent.idleSince + IDLE_AGENT_TTL_MS
    : null;

export const isIdleAgentExpired = (agent: IdleAgent, now: number): boolean => {
  const expiresAt = idleAgentExpiresAt(agent);
  return expiresAt !== null && now >= expiresAt;
};

export const createIdleExpiryScheduler = (onExpiry: () => void) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (agents: Iterable<IdleAgent>, now = Date.now(), maintenanceDeadlines: Iterable<number> = []) => {
    if (timer !== undefined) clearTimeout(timer);
    let nextExpiry: number | null = null;
    const consider = (expiry: number) => {
      if (expiry > now && (nextExpiry === null || expiry < nextExpiry)) nextExpiry = expiry;
    };
    for (const agent of agents) {
      const expiry = idleAgentExpiresAt(agent);
      if (expiry !== null) consider(expiry);
    }
    for (const deadline of maintenanceDeadlines) consider(deadline);
    timer = nextExpiry === null ? undefined : setTimeout(onExpiry, nextExpiry - now);
  };
};
