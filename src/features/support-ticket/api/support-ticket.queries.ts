import { useQuery } from "@tanstack/react-query";
import { supportTicketKeys } from "./support-ticket-api-keys";
import {
  getSupportTicketConnection,
  getSupportTicketIntegration,
  listSupportTickets,
} from "./support-ticket.service";

type SupportTicketIntegrationOptions = {
  enabled?: boolean;
};

export function useGetSupportTicketIntegration(
  projectId: string,
  { enabled = true }: SupportTicketIntegrationOptions = {}
) {
  return useQuery({
    queryKey: supportTicketKeys.integration(projectId),
    queryFn: () => getSupportTicketIntegration(projectId),
    enabled,
  });
}

export function useGetSupportTicketConnection() {
  return useQuery({
    queryKey: supportTicketKeys.connection(),
    queryFn: getSupportTicketConnection,
  });
}

export function useListSupportTickets(projectId: string) {
  return useQuery({
    queryKey: supportTicketKeys.list(projectId),
    queryFn: () => listSupportTickets(projectId),
  });
}
