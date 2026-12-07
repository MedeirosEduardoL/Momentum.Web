export const supportTicketKeys = {
  all: ["support-ticket"] as const,
  integration: (projectId: string) => [...supportTicketKeys.all, "integration", projectId] as const,
  connection: () => [...supportTicketKeys.all, "connection"] as const,
  list: (projectId: string) => [...supportTicketKeys.all, "list", projectId] as const,
};
