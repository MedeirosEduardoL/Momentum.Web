import { act, renderHook, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiError } from "@/test/api-errors";
import { createQueryWrapper } from "@/test/query-wrapper";
import { supportTicketKeys } from "../../api/support-ticket-api-keys";
import { importSupportTickets, refreshSupportTickets } from "../../api/support-ticket.service";
import { SUPPORT_TICKET_IMPORT_LIMIT } from "../lib/support-ticket-selection";
import type { SupportTicket, SupportTicketList } from "../types/support-ticket.types";
import { useSupportTicketWorkspace } from "./use-support-ticket-workspace";

vi.mock("../../api/support-ticket.service");
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const fresh: SupportTicket = {
  number: "456789",
  subject: "Nota fiscal não sai",
  status: "open",
  statusLabel: "Em atendimento",
  priority: "high",
  priorityLabel: "Alta",
  serviceName: null,
  requesterName: null,
  owner: { userId: "user-1", name: "Ana Souza" },
  openedAt: "2026-12-06T14:00:00Z",
  url: "https://suporte.exemplo.test/456789",
  isNew: true,
  card: null,
};
const imported: SupportTicket = {
  ...fresh,
  number: "456790",
  isNew: false,
  card: { cardId: "card-1", identifier: "MOM-40", isArchived: false },
};
const list: SupportTicketList = {
  refreshedAt: "2026-12-07T09:05:00Z",
  memberCount: 2,
  matchedMemberCount: 2,
  tickets: [fresh, imported],
};
const connection = {
  name: "Ana Souza",
  email: "ana@exemplo.test",
  expiresAt: "2026-12-07T21:00:00Z",
};
const onOpenBoard = vi.fn();

function renderWorkspace(tickets = list.tickets) {
  const { queryClient, wrapper } = createQueryWrapper();
  queryClient.setQueryData(supportTicketKeys.connection(), connection);
  const invalidateQueries = vi.spyOn(queryClient, "invalidateQueries");
  const { result } = renderHook(
    () => useSupportTicketWorkspace({ projectId: "project-1", tickets, onOpenBoard }),
    { wrapper }
  );

  return { result, queryClient, invalidateQueries };
}

beforeEach(() => {
  vi.mocked(refreshSupportTickets).mockReset().mockResolvedValue(list);
  vi.mocked(importSupportTickets)
    .mockReset()
    .mockResolvedValue({
      boardId: "board-9",
      cards: [{ ticketNumber: "456789", cardId: "card-2", identifier: "MOM-41", isCreated: true }],
    });
  vi.mocked(toast.error).mockClear();
  vi.mocked(toast.success).mockClear();
  onOpenBoard.mockClear();
});

describe("useSupportTicketWorkspace", () => {
  it("escolhe e desfaz a escolha só do chamado que ainda não tem card", () => {
    const { result } = renderWorkspace();

    act(() => result.current.toggle("456789"));
    act(() => result.current.toggle("456790"));

    expect(result.current.selected).toEqual(["456789"]);

    act(() => result.current.toggle("456789"));

    expect(result.current.selected).toEqual([]);
  });

  it("para de escolher no limite de chamados que o Core cria de uma vez", () => {
    const tickets = Array.from({ length: SUPPORT_TICKET_IMPORT_LIMIT + 1 }, (_, index) => ({
      ...fresh,
      number: String(457000 + index),
    }));
    const { result } = renderWorkspace(tickets);

    tickets.forEach(ticket => act(() => result.current.toggle(ticket.number)));

    expect(result.current.selected).toHaveLength(SUPPORT_TICKET_IMPORT_LIMIT);
    expect(result.current.selected).not.toContain(tickets[SUPPORT_TICKET_IMPORT_LIMIT].number);
    expect(result.current.isSelectionFull).toBe(true);

    act(() => result.current.toggle(tickets[0].number));

    expect(result.current.isSelectionFull).toBe(false);
  });

  it("guarda a lista atualizada do projeto", async () => {
    const { result, queryClient } = renderWorkspace();

    act(() => result.current.refreshTickets());

    await waitFor(() =>
      expect(queryClient.getQueryData(supportTicketKeys.list("project-1"))).toEqual(list)
    );
    expect(refreshSupportTickets).toHaveBeenCalledWith("project-1", expect.anything());
  });

  it("avisa a falha da atualização com o tempo de espera", async () => {
    vi.mocked(refreshSupportTickets).mockRejectedValue(
      apiError(429, "SupportTicketSourceRateLimited", "O Megabrain está no limite de uso.", {
        metadata: { retryAfterSeconds: 90 },
      })
    );
    const { result, queryClient } = renderWorkspace();

    act(() => result.current.refreshTickets());

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        "O Megabrain está no limite de uso. Disponível de novo em 2 minutos."
      )
    );
    expect(queryClient.getQueryData(supportTicketKeys.connection())).toEqual(connection);
  });

  it.each(["SupportTicketSessionExpired", "SupportTicketConnectionRequired"])(
    "volta ao formulário de entrada quando a atualização recusa com %s",
    async code => {
      vi.mocked(refreshSupportTickets).mockRejectedValue(apiError(412, code, "Entre de novo."));
      const { result, queryClient } = renderWorkspace();

      act(() => result.current.refreshTickets());

      await waitFor(() =>
        expect(queryClient.getQueryData(supportTicketKeys.connection())).toBeNull()
      );
    }
  );

  it("pergunta de novo pelo addon quando a atualização diz que ele foi desabilitado", async () => {
    vi.mocked(refreshSupportTickets).mockRejectedValue(
      apiError(
        404,
        "SupportTicketIntegrationNotFound",
        "O addon do Megabrain não está habilitado neste projeto."
      )
    );
    const { result, queryClient, invalidateQueries } = renderWorkspace();

    act(() => result.current.refreshTickets());

    await waitFor(() =>
      expect(invalidateQueries).toHaveBeenCalledWith({
        queryKey: supportTicketKeys.integration("project-1"),
      })
    );
    expect(toast.error).toHaveBeenCalledWith(
      "O addon do Megabrain não está habilitado neste projeto."
    );
    expect(queryClient.getQueryData(supportTicketKeys.connection())).toEqual(connection);
  });

  it("cria os cards escolhidos, limpa a escolha e oferece abrir o board", async () => {
    const { result, invalidateQueries } = renderWorkspace();

    act(() => result.current.toggle("456789"));
    await act(() => result.current.createCards());

    expect(importSupportTickets).toHaveBeenCalledWith(
      { projectId: "project-1", ticketNumbers: ["456789"] },
      expect.anything()
    );
    expect(result.current.selected).toEqual([]);
    expect(invalidateQueries).toHaveBeenCalledWith();

    const [message, options] = vi.mocked(toast.success).mock.calls[0];
    expect(message).toBe("1 card criado no board Movidesk - Megabrain.");
    const action = options?.action as { label: string; onClick: () => void };
    expect(action.label).toBe("Abrir board");
    action.onClick();
    expect(onOpenBoard).toHaveBeenCalledWith("board-9");
  });

  it("avisa e volta ao formulário de entrada quando a sessão expirou ao criar os cards", async () => {
    vi.mocked(importSupportTickets).mockRejectedValue(
      apiError(412, "SupportTicketSessionExpired", "Entre de novo no Megabrain.")
    );
    const { result, queryClient } = renderWorkspace();

    act(() => result.current.toggle("456789"));
    await act(() => result.current.createCards());

    expect(toast.error).toHaveBeenCalledWith("Entre de novo no Megabrain.");
    expect(queryClient.getQueryData(supportTicketKeys.connection())).toBeNull();
  });
});
