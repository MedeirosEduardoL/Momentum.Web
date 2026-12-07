import { toast } from "sonner";
import { toastApiError } from "@/shared/api/toast-api-error";
import {
  useDisableSupportTicketIntegrationMutation,
  useEnableSupportTicketIntegrationMutation,
} from "../../api/support-ticket.mutations";
import { SUPPORT_TICKET_BOARD_NAME } from "../lib/support-ticket-description";

export function useSupportTicketIntegrationActions(projectId: string) {
  const enableMutation = useEnableSupportTicketIntegrationMutation();
  const disableMutation = useDisableSupportTicketIntegrationMutation();

  function enable() {
    enableMutation.mutate(projectId, {
      onSuccess: () =>
        toast.success(`Addon do Megabrain habilitado, com o board ${SUPPORT_TICKET_BOARD_NAME}.`),
      onError: toastApiError,
    });
  }

  async function disable() {
    try {
      await disableMutation.mutateAsync(projectId);
      toast.success("Addon do Megabrain desabilitado.");
    } catch (error) {
      toastApiError(error);
    }
  }

  return { enable, disable, isEnabling: enableMutation.isPending };
}
