import { Inbox, Plus, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/shared/ui/button";
import { EmptyState } from "@/shared/ui/empty-state";
import { QueryContent } from "@/shared/ui/query-content";
import { useListSupportTickets } from "../api/support-ticket.queries";
import { useSupportTicketWorkspace } from "../model/hooks/use-support-ticket-workspace";
import { describeMatchedMembers, describeRefresh } from "../model/lib/support-ticket-description";
import { SUPPORT_TICKET_IMPORT_LIMIT } from "../model/lib/support-ticket-selection";
import type { SupportTicketCard, SupportTicketList } from "../model/types/support-ticket.types";
import { SupportTicketTable } from "./support-ticket-table";

type SupportTicketWorkspaceLinks = {
  renderCardLink: (card: SupportTicketCard) => ReactNode;
  onOpenBoard: (boardId: string) => void;
};

type SupportTicketWorkspaceProps = SupportTicketWorkspaceLinks & {
  projectId: string;
};

type SupportTicketListViewProps = SupportTicketWorkspaceProps & {
  list: SupportTicketList;
};

function emptyListTitle(list: SupportTicketList) {
  return list.refreshedAt
    ? "Nenhum chamado aberto para as pessoas do time."
    : "Atualize para trazer os chamados abertos do time.";
}

function SupportTicketListView({
  projectId,
  list,
  renderCardLink,
  onOpenBoard,
}: SupportTicketListViewProps) {
  const workspace = useSupportTicketWorkspace({ projectId, tickets: list.tickets, onOpenBoard });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line pb-3">
        <Button
          variant="secondary"
          size="sm"
          isLoading={workspace.isRefreshing}
          disabled={workspace.isBusy}
          onClick={workspace.refreshTickets}
        >
          {!workspace.isRefreshing && <RefreshCw aria-hidden />}
          Atualizar chamados
        </Button>
        <span className="text-sm text-ink-subtle">{describeRefresh(list)}</span>
        {workspace.selected.length > 0 && (
          <div className="ml-auto flex flex-wrap items-center gap-x-3 gap-y-2">
            {workspace.isSelectionFull && (
              <span className="text-sm text-ink-subtle">
                Até {SUPPORT_TICKET_IMPORT_LIMIT} chamados por vez.
              </span>
            )}
            <Button
              size="sm"
              isLoading={workspace.isCreating}
              disabled={workspace.isBusy}
              onClick={workspace.createCards}
            >
              {!workspace.isCreating && <Plus aria-hidden />}
              Criar cards ({workspace.selected.length})
            </Button>
          </div>
        )}
      </div>
      {list.refreshedAt && <p className="text-sm text-ink-muted">{describeMatchedMembers(list)}</p>}
      {list.tickets.length === 0 ? (
        <EmptyState icon={<Inbox className="size-6" />} title={emptyListTitle(list)} />
      ) : (
        <SupportTicketTable
          tickets={list.tickets}
          selected={workspace.selected}
          isBusy={workspace.isBusy}
          onToggle={workspace.toggle}
          renderCardLink={renderCardLink}
        />
      )}
    </div>
  );
}

export function SupportTicketWorkspace({ projectId, ...links }: SupportTicketWorkspaceProps) {
  const tickets = useListSupportTickets(projectId);

  return (
    <QueryContent
      query={tickets}
      loadingLabel="Carregando os chamados…"
      errorTitle="Não foi possível carregar os chamados"
    >
      {list => <SupportTicketListView projectId={projectId} list={list} {...links} />}
    </QueryContent>
  );
}
