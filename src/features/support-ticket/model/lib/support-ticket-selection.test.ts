import { describe, expect, it } from "vitest";
import type { SupportTicket } from "../types/support-ticket.types";
import {
  canToggle,
  isSelectable,
  isSelectionFull,
  keepSelectable,
  SUPPORT_TICKET_IMPORT_LIMIT,
  toggleSelection,
} from "./support-ticket-selection";

const openTicket: SupportTicket = {
  number: "456789",
  subject: "Fatura em duplicidade",
  status: "open",
  statusLabel: "Em atendimento",
  priority: "high",
  priorityLabel: "Alta",
  serviceName: "Financeiro",
  requesterName: "Cliente Exemplo",
  owner: { userId: "user-1", name: "Ana Souza" },
  openedAt: "2026-12-01T13:00:00Z",
  url: "https://suporte.exemplo.test/Ticket/EditByProtocol/456789",
  isNew: true,
  card: null,
};

const ticketWithCard: SupportTicket = {
  ...openTicket,
  number: "456790",
  card: { cardId: "card-1", identifier: "MOM-31", isArchived: false },
};

const fullSelection = Array.from({ length: SUPPORT_TICKET_IMPORT_LIMIT }, (_, index) =>
  String(456000 + index)
);

describe("isSelectable", () => {
  it("deixa escolher o chamado que ainda não virou card", () => {
    expect(isSelectable(openTicket)).toBe(true);
  });

  it("não deixa escolher o chamado que já virou card", () => {
    expect(isSelectable(ticketWithCard)).toBe(false);
  });
});

describe("isSelectionFull", () => {
  it("chega ao limite com 50 chamados, o máximo que o Core cria de uma vez", () => {
    expect(isSelectionFull(fullSelection.slice(1))).toBe(false);
    expect(isSelectionFull(fullSelection)).toBe(true);
  });
});

describe("canToggle", () => {
  it("deixa marcar o chamado sem card enquanto a escolha não chegou ao limite", () => {
    expect(canToggle(openTicket, fullSelection.slice(1))).toBe(true);
  });

  it("não deixa marcar outro chamado com a escolha no limite", () => {
    expect(canToggle(openTicket, fullSelection)).toBe(false);
  });

  it("deixa desmarcar o chamado escolhido com a escolha no limite", () => {
    expect(canToggle(openTicket, [...fullSelection.slice(1), openTicket.number])).toBe(true);
  });

  it("não deixa marcar o chamado que já virou card", () => {
    expect(canToggle(ticketWithCard, [])).toBe(false);
  });
});

describe("keepSelectable", () => {
  it("tira da escolha o chamado que sumiu da lista ou já virou card", () => {
    expect(keepSelectable(["456789", "456790", "456791"], [openTicket, ticketWithCard])).toEqual([
      "456789",
    ]);
  });
});

describe("toggleSelection", () => {
  it("marca o chamado que não estava escolhido, no fim da escolha", () => {
    expect(toggleSelection(["456700"], "456789")).toEqual(["456700", "456789"]);
  });

  it("desmarca o chamado escolhido", () => {
    expect(toggleSelection(["456700", "456789"], "456789")).toEqual(["456700"]);
  });

  it("não passa do limite de chamados escolhidos", () => {
    expect(toggleSelection(fullSelection, "456789")).toEqual(fullSelection);
  });
});
