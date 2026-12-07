import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/shared/api/client";
import { apiError, networkFailure } from "@/test/api-errors";
import {
  connectSupportTicketSource,
  disableSupportTicketIntegration,
  disconnectSupportTicketSource,
  enableSupportTicketIntegration,
  getSupportTicketConnection,
  getSupportTicketIntegration,
  importSupportTickets,
  listSupportTickets,
  refreshSupportTickets,
} from "./support-ticket.service";

vi.mock("@/shared/api/client", () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

const integrationDto = {
  project_id: "project-1",
  board_id: "board-9",
  enabled_at: "2026-12-07T09:00:00Z",
};

const connectionDto = {
  name: "Ana Souza",
  email: "ana@exemplo.test",
  expires_at: "2026-12-07T21:00:00Z",
};

const ticketDto = {
  number: "456789",
  subject: "Nota fiscal não sai",
  status: "open",
  status_label: "Em atendimento",
  priority: "high",
  priority_label: "Alta",
  service_name: "Faturamento",
  requester_name: "Cliente Sintético",
  owner: { user_id: "user-1", name: "Ana Souza" },
  opened_at: "2026-12-06T14:00:00Z",
  url: "https://suporte.exemplo.test/456789",
  is_new: false,
  card: { card_id: "card-1", identifier: "MOM-40", is_archived: false },
};

const ticket = {
  number: "456789",
  subject: "Nota fiscal não sai",
  status: "open",
  statusLabel: "Em atendimento",
  priority: "high",
  priorityLabel: "Alta",
  serviceName: "Faturamento",
  requesterName: "Cliente Sintético",
  owner: { userId: "user-1", name: "Ana Souza" },
  openedAt: "2026-12-06T14:00:00Z",
  url: "https://suporte.exemplo.test/456789",
  isNew: false,
  card: { cardId: "card-1", identifier: "MOM-40", isArchived: false },
};

const listDto = {
  refreshed_at: "2026-12-07T09:05:00Z",
  member_count: 4,
  matched_member_count: 3,
  tickets: [ticketDto],
};

const list = {
  refreshedAt: "2026-12-07T09:05:00Z",
  memberCount: 4,
  matchedMemberCount: 3,
  tickets: [ticket],
};

beforeEach(() => {
  vi.mocked(api.get).mockReset();
  vi.mocked(api.post).mockReset();
  vi.mocked(api.put).mockReset();
  vi.mocked(api.delete).mockReset().mockResolvedValue({ data: null });
});

describe("getSupportTicketIntegration", () => {
  it("adapta o addon habilitado no projeto", async () => {
    vi.mocked(api.get).mockResolvedValue({ data: integrationDto });

    await expect(getSupportTicketIntegration("project-1")).resolves.toEqual({
      projectId: "project-1",
      boardId: "board-9",
      enabledAt: "2026-12-07T09:00:00Z",
    });
    expect(api.get).toHaveBeenCalledWith("/api/v1/support-ticket-integrations/project-1");
  });

  it("devolve nulo quando o addon não está habilitado no projeto", async () => {
    vi.mocked(api.get).mockRejectedValue(
      apiError(404, "SupportTicketIntegrationNotFound", "O addon não está habilitado.")
    );

    await expect(getSupportTicketIntegration("project-1")).resolves.toBeNull();
  });

  it("deixa passar as outras falhas", async () => {
    vi.mocked(api.get).mockRejectedValue(networkFailure);

    await expect(getSupportTicketIntegration("project-1")).rejects.toBe(networkFailure);
  });
});

describe("enableSupportTicketIntegration e disableSupportTicketIntegration", () => {
  it("habilita pela rota do projeto, sem corpo", async () => {
    vi.mocked(api.put).mockResolvedValue({ data: integrationDto });

    await expect(enableSupportTicketIntegration("project-1")).resolves.toMatchObject({
      boardId: "board-9",
    });
    expect(api.put).toHaveBeenCalledWith("/api/v1/support-ticket-integrations/project-1");
  });

  it("desabilita pela rota de exclusão do projeto", async () => {
    await disableSupportTicketIntegration("project-1");

    expect(api.delete).toHaveBeenCalledWith("/api/v1/support-ticket-integrations/project-1");
  });
});

describe("getSupportTicketConnection", () => {
  it("adapta a conexão da pessoa", async () => {
    vi.mocked(api.get).mockResolvedValue({ data: connectionDto });

    await expect(getSupportTicketConnection()).resolves.toEqual({
      name: "Ana Souza",
      email: "ana@exemplo.test",
      expiresAt: "2026-12-07T21:00:00Z",
    });
    expect(api.get).toHaveBeenCalledWith("/api/v1/support-ticket-connections/me");
  });

  it("devolve nulo quando a pessoa não entrou no Megabrain", async () => {
    vi.mocked(api.get).mockRejectedValue(
      apiError(404, "SupportTicketConnectionNotFound", "Sem conexão.")
    );

    await expect(getSupportTicketConnection()).resolves.toBeNull();
  });
});

describe("connectSupportTicketSource e disconnectSupportTicketSource", () => {
  it("manda o login e a senha com o prazo maior de quem espera o Megabrain", async () => {
    vi.mocked(api.put).mockResolvedValue({ data: connectionDto });

    await expect(
      connectSupportTicketSource({ login: "ana.souza", password: "segredo-sintetico" })
    ).resolves.toMatchObject({ name: "Ana Souza" });
    expect(api.put).toHaveBeenCalledWith(
      "/api/v1/support-ticket-connections/me",
      { login: "ana.souza", password: "segredo-sintetico" },
      { timeout: 60_000 }
    );
  });

  it("sai do Megabrain pela rota de exclusão", async () => {
    await disconnectSupportTicketSource();

    expect(api.delete).toHaveBeenCalledWith("/api/v1/support-ticket-connections/me");
  });
});

describe("listSupportTickets e refreshSupportTickets", () => {
  it("lê a lista guardada do projeto, com os chamados adaptados", async () => {
    vi.mocked(api.get).mockResolvedValue({ data: listDto });

    await expect(listSupportTickets("project-1")).resolves.toEqual(list);
    expect(api.get).toHaveBeenCalledWith("/api/v1/support-tickets", {
      params: { project_id: "project-1" },
    });
  });

  it("lê o chamado sem responsável, sem urgência e sem card", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: {
        ...listDto,
        tickets: [{ ...ticketDto, owner: null, priority: null, priority_label: null, card: null }],
      },
    });

    const result = await listSupportTickets("project-1");

    expect(result.tickets[0]).toMatchObject({
      owner: null,
      priority: null,
      priorityLabel: null,
      card: null,
    });
  });

  it("atualiza com o prazo maior de quem espera o Megabrain", async () => {
    vi.mocked(api.post).mockResolvedValue({ data: listDto });

    await expect(refreshSupportTickets("project-1")).resolves.toEqual(list);
    expect(api.post).toHaveBeenCalledWith(
      "/api/v1/support-ticket-refreshes",
      { project_id: "project-1" },
      { timeout: 60_000 }
    );
  });
});

describe("importSupportTickets", () => {
  it("manda os números escolhidos e adapta os cards devolvidos", async () => {
    vi.mocked(api.post).mockResolvedValue({
      data: {
        board_id: "board-9",
        cards: [
          { ticket_number: "456789", card_id: "card-1", identifier: "MOM-40", created: true },
        ],
      },
    });

    await expect(
      importSupportTickets({ projectId: "project-1", ticketNumbers: ["456789"] })
    ).resolves.toEqual({
      boardId: "board-9",
      cards: [{ ticketNumber: "456789", cardId: "card-1", identifier: "MOM-40", isCreated: true }],
    });
    expect(api.post).toHaveBeenCalledWith("/api/v1/support-ticket-imports", {
      project_id: "project-1",
      ticket_numbers: ["456789"],
    });
  });
});
