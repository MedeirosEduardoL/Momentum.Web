import { describe, expect, it } from "vitest";
import type { ImportedSupportTicketCard, SupportTicketList } from "../types/support-ticket.types";
import {
  describeImport,
  describeMatchedMembers,
  describeRefresh,
} from "./support-ticket-description";

const list: SupportTicketList = {
  refreshedAt: null,
  memberCount: 3,
  matchedMemberCount: 2,
  tickets: [],
};

function importedCard(ticketNumber: string, isCreated: boolean): ImportedSupportTicketCard {
  return { ticketNumber, cardId: `card-${ticketNumber}`, identifier: "MOM-1", isCreated };
}

describe("describeRefresh", () => {
  it("diz quando a lista nunca foi atualizada", () => {
    expect(describeRefresh(list)).toBe("Ainda não atualizado");
  });

  it("diz a data e a hora da última atualização", () => {
    const refreshedAt = new Date(2026, 11, 7, 14, 30).toISOString();

    expect(describeRefresh({ ...list, refreshedAt })).toBe("Atualizado 07/12/2026, 14:30");
  });
});

describe("describeMatchedMembers", () => {
  it("diz quantas pessoas do time têm conta no Megabrain", () => {
    expect(describeMatchedMembers(list)).toBe(
      "2 de 3 pessoas do time têm conta no Megabrain com o mesmo e-mail."
    );
  });

  it("usa o singular no time de uma pessoa", () => {
    expect(describeMatchedMembers({ ...list, memberCount: 1, matchedMemberCount: 0 })).toBe(
      "0 de 1 pessoa do time tem conta no Megabrain com o mesmo e-mail."
    );
  });
});

describe("describeImport", () => {
  it("conta os cards criados no board do addon", () => {
    const cards = [importedCard("1", true), importedCard("2", true)];

    expect(describeImport({ boardId: "board-1", cards })).toBe(
      "2 cards criados no board Movidesk - Megabrain."
    );
  });

  it("usa o singular para um card só", () => {
    expect(describeImport({ boardId: "board-1", cards: [importedCard("1", true)] })).toBe(
      "1 card criado no board Movidesk - Megabrain."
    );
  });

  it("avisa dos chamados que já tinham card", () => {
    const cards = [importedCard("1", true), importedCard("2", false), importedCard("3", false)];

    expect(describeImport({ boardId: "board-1", cards })).toBe(
      "1 card criado no board Movidesk - Megabrain. 2 chamados já tinham card."
    );
  });

  it("diz só que o chamado já tinha card quando nada foi criado", () => {
    expect(describeImport({ boardId: "board-1", cards: [importedCard("1", false)] })).toBe(
      "1 chamado já tinha card."
    );
  });
});
