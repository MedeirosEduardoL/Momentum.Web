import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Project } from "@/features/project";
import { api } from "@/shared/api/client";
import { apiError } from "@/test/api-errors";
import { createQueryWrapper } from "@/test/query-wrapper";
import {
  connectSupportTicketSource,
  getSupportTicketConnection,
  getSupportTicketIntegration,
  listSupportTickets,
  refreshSupportTickets,
} from "../api/support-ticket.service";
import type { SupportTicket, SupportTicketList } from "../model/types/support-ticket.types";
import { ProjectSupportTickets } from "./project-support-tickets";

vi.mock("../api/support-ticket.service");
vi.mock("@/shared/api/client", () => ({ api: { get: vi.fn() } }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const integration = {
  projectId: "project-1",
  boardId: "board-9",
  enabledAt: "2026-12-07T09:00:00Z",
};
const connection = {
  name: "Ana Souza",
  email: "ana@exemplo.test",
  expiresAt: "2026-12-07T21:00:00Z",
};
const fresh: SupportTicket = {
  number: "456789",
  subject: "<b>Nota fiscal</b> não sai",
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
  subject: "Boleto duplicado",
  owner: null,
  priority: null,
  priorityLabel: null,
  isNew: false,
  card: { cardId: "card-1", identifier: "MOM-40", isArchived: false },
};
const list: SupportTicketList = {
  refreshedAt: "2026-12-07T09:05:00Z",
  memberCount: 4,
  matchedMemberCount: 3,
  tickets: [fresh, imported],
};
const renderAddonsLink = vi.fn(() => <a href="/organizacao/projetos/project-1/addons">Addons</a>);
const renderCardLink = vi.fn((card: { identifier: string }, boardId: string) => (
  <a href={`/projetos/project-1/boards?board=${boardId}`}>{card.identifier}</a>
));

function withRole(role: Project["role"]) {
  vi.mocked(api.get).mockResolvedValue({
    data: [{ project_id: "project-1", name: "Momentum", key: "MOM", role }],
  });
}

function renderPage() {
  render(
    <ProjectSupportTickets
      projectId="project-1"
      renderAddonsLink={renderAddonsLink}
      renderCardLink={renderCardLink}
      onOpenBoard={vi.fn()}
    />,
    { wrapper: createQueryWrapper().wrapper }
  );

  return userEvent.setup();
}

beforeEach(() => {
  withRole("administrator");
  vi.mocked(getSupportTicketIntegration).mockReset().mockResolvedValue(integration);
  vi.mocked(getSupportTicketConnection).mockReset().mockResolvedValue(connection);
  vi.mocked(listSupportTickets).mockReset().mockResolvedValue(list);
  vi.mocked(refreshSupportTickets).mockReset().mockResolvedValue(list);
  vi.mocked(connectSupportTicketSource).mockReset().mockResolvedValue(connection);
});

describe("ProjectSupportTickets", () => {
  it("avisa quem não administra o projeto, sem perguntar pelo addon", async () => {
    withRole("member");

    renderPage();

    expect(
      await screen.findByText("Só quem administra o projeto usa o addon do Megabrain.")
    ).toBeVisible();
    expect(getSupportTicketIntegration).not.toHaveBeenCalled();
  });

  it("leva à aba Addons quando o addon não está habilitado", async () => {
    vi.mocked(getSupportTicketIntegration).mockResolvedValue(null);

    renderPage();

    expect(await screen.findByText("O addon do Megabrain não está habilitado")).toBeVisible();
    expect(screen.getByRole("link", { name: "Addons" })).toBeVisible();
  });

  it("pede para entrar no Megabrain quem ainda não tem conexão, sem o navegador preencher a senha salva", async () => {
    vi.mocked(getSupportTicketConnection).mockResolvedValue(null);

    const user = renderPage();

    const login = await screen.findByRole("textbox", { name: "Login do Movidesk" });
    const password = screen.getByLabelText("Senha");
    expect(login).toHaveAttribute("autocomplete", "off");
    expect(login).toHaveAttribute("name", "login");
    expect(password).toHaveAttribute("autocomplete", "new-password");
    expect(password).toHaveAttribute("type", "password");

    await user.type(login, "ana.souza");
    await user.type(password, "segredo-sintetico");
    await user.click(screen.getByRole("button", { name: "Entrar no Megabrain" }));

    expect(await screen.findByText(/Conectado ao Megabrain como/, { exact: false })).toBeVisible();
    expect(vi.mocked(connectSupportTicketSource).mock.calls[0][0]).toEqual({
      login: "ana.souza",
      password: "segredo-sintetico",
    });
  });

  it("mostra os chamados como texto, com o link do chamado, o selo Novo e o card criado", async () => {
    renderPage();

    const table = await screen.findByRole("table");
    const rows = within(table).getAllByRole("row");

    expect(within(rows[1]).getByText("<b>Nota fiscal</b> não sai")).toBeVisible();
    expect(within(rows[1]).getByText("Novo")).toBeVisible();
    expect(
      within(rows[1]).getByRole("link", { name: "456789 (abre em outra aba)" })
    ).toHaveAttribute("rel", "noopener noreferrer");
    expect(within(rows[2]).getByRole("link", { name: "MOM-40" })).toBeVisible();
    expect(within(rows[2]).getByText("Sem responsável")).toBeVisible();
    expect(
      within(rows[2]).getByRole("checkbox", { name: "Escolher o chamado 456790" })
    ).toBeDisabled();
    expect(renderCardLink).toHaveBeenCalledWith(imported.card, "board-9");
    expect(
      screen.getByText("3 de 4 pessoas do time têm conta no Megabrain com o mesmo e-mail.")
    ).toBeVisible();
  });

  it("mostra o botão de criar cards com a quantidade escolhida", async () => {
    const user = renderPage();

    await user.click(await screen.findByRole("checkbox", { name: "Escolher o chamado 456789" }));

    expect(screen.getByRole("button", { name: "Criar cards (1)" })).toBeEnabled();
  });

  it("trava a escolha em 50 chamados e avisa o limite ao lado de criar cards", async () => {
    const tickets = Array.from({ length: 51 }, (_, index) => ({
      ...fresh,
      number: String(457000 + index),
    }));
    vi.mocked(listSupportTickets).mockResolvedValue({ ...list, tickets });

    const user = renderPage();

    const checkboxes = await screen.findAllByRole("checkbox");
    for (const checkbox of checkboxes.slice(0, 50)) {
      await user.click(checkbox);
    }

    expect(screen.getByRole("button", { name: "Criar cards (50)" })).toBeEnabled();
    expect(screen.getByText("Até 50 chamados por vez.")).toBeVisible();
    expect(screen.getByRole("checkbox", { name: "Escolher o chamado 457050" })).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: "Escolher o chamado 457000" })).toBeEnabled();
  });

  it("pede para atualizar quando a lista nunca foi atualizada", async () => {
    vi.mocked(listSupportTickets).mockResolvedValue({ ...list, refreshedAt: null, tickets: [] });

    renderPage();

    expect(
      await screen.findByText("Atualize para trazer os chamados abertos do time.")
    ).toBeVisible();
    expect(screen.getByText("Ainda não atualizado")).toBeVisible();
  });

  it("volta ao formulário de entrada quando a sessão no Megabrain expirou", async () => {
    vi.mocked(refreshSupportTickets).mockRejectedValue(
      apiError(412, "SupportTicketSessionExpired", "Entre de novo no Megabrain.")
    );

    const user = renderPage();

    await user.click(await screen.findByRole("button", { name: "Atualizar chamados" }));

    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Entrar no Megabrain" })).toBeVisible()
    );
  });
});
