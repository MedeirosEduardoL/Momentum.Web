import { toastApiError } from "@/shared/api/toast-api-error";
import { useDisconnectSupportTicketSourceMutation } from "../../api/support-ticket.mutations";

export function useSupportTicketSignOut() {
  const disconnect = useDisconnectSupportTicketSourceMutation();

  function signOut() {
    disconnect.mutate(undefined, { onError: toastApiError });
  }

  return { signOut, isSigningOut: disconnect.isPending };
}
