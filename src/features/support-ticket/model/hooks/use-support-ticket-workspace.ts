import { useState } from "react";
import { toast } from "sonner";
import { toastApiError } from "@/shared/api/toast-api-error";
import {
  useImportSupportTicketsMutation,
  useRefreshSupportTicketsMutation,
} from "../../api/support-ticket.mutations";
import { describeImport } from "../lib/support-ticket-description";
import { isSelectionFull, keepSelectable, toggleSelection } from "../lib/support-ticket-selection";
import type { SupportTicket } from "../types/support-ticket.types";

type SupportTicketWorkspaceOptions = {
  projectId: string;
  tickets: SupportTicket[];
  onOpenBoard: (boardId: string) => void;
};

export function useSupportTicketWorkspace({
  projectId,
  tickets,
  onOpenBoard,
}: SupportTicketWorkspaceOptions) {
  const [chosen, setChosen] = useState<string[]>([]);
  const refresh = useRefreshSupportTicketsMutation();
  const importTickets = useImportSupportTicketsMutation();
  const selected = keepSelectable(chosen, tickets);

  function toggle(ticketNumber: string) {
    setChosen(toggleSelection(selected, ticketNumber));
  }

  function refreshTickets() {
    refresh.mutate(projectId, { onError: toastApiError });
  }

  async function createCards() {
    try {
      const result = await importTickets.mutateAsync({ projectId, ticketNumbers: selected });
      setChosen([]);
      toast.success(describeImport(result), {
        action: { label: "Abrir board", onClick: () => onOpenBoard(result.boardId) },
      });
    } catch (error) {
      toastApiError(error);
    }
  }

  return {
    selected,
    isSelectionFull: isSelectionFull(selected),
    toggle,
    refreshTickets,
    createCards,
    isRefreshing: refresh.isPending,
    isCreating: importTickets.isPending,
    isBusy: refresh.isPending || importTickets.isPending,
  };
}
