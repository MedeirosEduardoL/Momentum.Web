import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isConnectionLost, isIntegrationMissing } from "../model/lib/support-ticket-errors";
import { supportTicketKeys } from "./support-ticket-api-keys";
import {
  connectSupportTicketSource,
  disableSupportTicketIntegration,
  disconnectSupportTicketSource,
  enableSupportTicketIntegration,
  importSupportTickets,
  refreshSupportTickets,
} from "./support-ticket.service";

function useForgetLostConnection() {
  const queryClient = useQueryClient();

  return (error: unknown) => {
    if (isConnectionLost(error)) {
      queryClient.setQueryData(supportTicketKeys.connection(), null);
    }
  };
}

function useForgetMissingIntegration() {
  const queryClient = useQueryClient();

  return (error: unknown, projectId: string) => {
    if (isIntegrationMissing(error)) {
      queryClient.invalidateQueries({ queryKey: supportTicketKeys.integration(projectId) });
    }
  };
}

export function useEnableSupportTicketIntegrationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: enableSupportTicketIntegration,
    onSettled: () => queryClient.invalidateQueries(),
  });
}

export function useDisableSupportTicketIntegrationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: disableSupportTicketIntegration,
    onSettled: () => queryClient.invalidateQueries({ queryKey: supportTicketKeys.all }),
  });
}

export function useConnectSupportTicketSourceMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: connectSupportTicketSource,
    gcTime: 0,
    onSuccess: connection => queryClient.setQueryData(supportTicketKeys.connection(), connection),
  });
}

export function useDisconnectSupportTicketSourceMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: disconnectSupportTicketSource,
    onSettled: () => queryClient.invalidateQueries({ queryKey: supportTicketKeys.connection() }),
  });
}

export function useRefreshSupportTicketsMutation() {
  const queryClient = useQueryClient();
  const forgetLostConnection = useForgetLostConnection();
  const forgetMissingIntegration = useForgetMissingIntegration();

  return useMutation({
    mutationFn: refreshSupportTickets,
    onSuccess: (list, projectId) =>
      queryClient.setQueryData(supportTicketKeys.list(projectId), list),
    onError: (error, projectId) => {
      forgetLostConnection(error);
      forgetMissingIntegration(error, projectId);
    },
  });
}

export function useImportSupportTicketsMutation() {
  const queryClient = useQueryClient();
  const forgetLostConnection = useForgetLostConnection();

  return useMutation({
    mutationFn: importSupportTickets,
    onError: forgetLostConnection,
    onSettled: () => queryClient.invalidateQueries(),
  });
}
