import { describe, expect, it } from "vitest";
import type { CardStateColumn, CardSummary } from "../types/card.types";
import { changesOrder, dropNeighbors, placeCard, stepNeighbors } from "./card-order";

const fresh = { id: "state-1", name: "Novo", category: "to_do" as const, position: 1 };

function cardOf(id: string): CardSummary {
  return {
    id,
    projectId: "project-1",
    identifier: `MOM-${id}`,
    type: "issue",
    title: `Card ${id}`,
    state: fresh,
    priority: "medium",
    assignee: null,
    featureId: null,
    progress: 0,
    taskCount: 0,
    doneTaskCount: 0,
    subitemCounts: {
      task: { total: 0, done: 0 },
      bug: { total: 0, done: 0 },
      impediment: { total: 0, done: 0 },
    },
    isArchived: false,
    updatedAt: "2026-11-26T12:00:00Z",
  };
}

const cards = ["a", "b", "c"].map(cardOf);

function idsOf(column: CardStateColumn) {
  return column.cards.map(card => card.id);
}

describe("stepNeighbors", () => {
  it("subir põe o card entre o de cima do de cima e o de cima", () => {
    expect(stepNeighbors(cards, "c", -1)).toEqual({ aboveCardId: "a", belowCardId: "b" });
  });

  it("descer o primeiro o põe entre o segundo e o terceiro", () => {
    expect(stepNeighbors(cards, "a", 1)).toEqual({ aboveCardId: "b", belowCardId: "c" });
  });

  it("subir o segundo o põe no topo", () => {
    expect(stepNeighbors(cards, "b", -1)).toEqual({ aboveCardId: null, belowCardId: "a" });
  });

  it("não sobe o primeiro nem desce o último", () => {
    expect(stepNeighbors(cards, "a", -1)).toBeNull();
    expect(stepNeighbors(cards, "c", 1)).toBeNull();
  });
});

describe("dropNeighbors", () => {
  it("solto acima de um cartão, fica entre ele e o de cima dele", () => {
    expect(dropNeighbors(cards, "c", "b", "above")).toEqual({ aboveCardId: "a", belowCardId: "b" });
  });

  it("solto abaixo do último, fica no fim", () => {
    expect(dropNeighbors(cards, "a", "c", "below")).toEqual({
      aboveCardId: "c",
      belowCardId: null,
    });
  });
});

describe("changesOrder", () => {
  it("diz que não muda quando os vizinhos são os de agora", () => {
    expect(changesOrder(cards, "b", { aboveCardId: "a", belowCardId: "c" })).toBe(false);
    expect(changesOrder(cards, "b", { aboveCardId: "c", belowCardId: null })).toBe(true);
  });
});

describe("placeCard", () => {
  const column: CardStateColumn = { state: fresh, totalCount: 3, cards };

  it("mostra o card logo abaixo do vizinho de cima", () => {
    const [placed] = placeCard([column], { cardId: "a", aboveCardId: "b", belowCardId: "c" });

    expect(idsOf(placed)).toEqual(["b", "a", "c"]);
  });

  it("sem vizinho de cima, mostra o card acima do de baixo", () => {
    const [placed] = placeCard([column], { cardId: "c", aboveCardId: null, belowCardId: "a" });

    expect(idsOf(placed)).toEqual(["c", "a", "b"]);
  });

  it("sem posição pendente, devolve as mesmas colunas", () => {
    expect(placeCard([column], null)).toEqual([column]);
  });
});
