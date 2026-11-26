import type {
  CardDropSide,
  CardNeighbors,
  CardPlacement,
  CardStateColumn,
  CardSummary,
} from "../types/card.types";

type CardStep = -1 | 1;

function exceptCard(cards: CardSummary[], cardId: string) {
  return cards.filter(card => card.id !== cardId);
}

function idAt(cards: CardSummary[], index: number) {
  return cards[index]?.id ?? null;
}

function neighborsAt(cards: CardSummary[], cardId: string, index: number): CardNeighbors {
  const others = exceptCard(cards, cardId);

  return { aboveCardId: idAt(others, index - 1), belowCardId: idAt(others, index) };
}

function insertionIndex(cards: CardSummary[], neighbors: CardNeighbors) {
  const aboveIndex = cards.findIndex(card => card.id === neighbors.aboveCardId);

  if (aboveIndex >= 0) {
    return aboveIndex + 1;
  }

  return Math.max(
    cards.findIndex(card => card.id === neighbors.belowCardId),
    0
  );
}

export function stepNeighbors(
  cards: CardSummary[],
  cardId: string,
  step: CardStep
): CardNeighbors | null {
  const index = cards.findIndex(card => card.id === cardId);
  const target = index + step;

  if (index < 0 || target < 0 || target >= cards.length) {
    return null;
  }

  return neighborsAt(cards, cardId, target);
}

export function dropNeighbors(
  cards: CardSummary[],
  draggedId: string,
  targetId: string,
  side: CardDropSide
): CardNeighbors {
  const targetIndex = exceptCard(cards, draggedId).findIndex(card => card.id === targetId);

  return neighborsAt(cards, draggedId, side === "above" ? targetIndex : targetIndex + 1);
}

export function changesOrder(cards: CardSummary[], cardId: string, neighbors: CardNeighbors) {
  const index = cards.findIndex(card => card.id === cardId);

  return (
    idAt(cards, index - 1) !== neighbors.aboveCardId ||
    idAt(cards, index + 1) !== neighbors.belowCardId
  );
}

export function placeCard(
  columns: CardStateColumn[],
  placement: CardPlacement | null
): CardStateColumn[] {
  if (!placement) {
    return columns;
  }

  return columns.map(column => {
    const card = column.cards.find(shown => shown.id === placement.cardId);

    if (!card) {
      return column;
    }

    const others = exceptCard(column.cards, card.id);
    const index = insertionIndex(others, placement);

    return { ...column, cards: [...others.slice(0, index), card, ...others.slice(index)] };
  });
}
