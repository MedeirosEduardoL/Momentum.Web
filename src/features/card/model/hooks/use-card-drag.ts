import { useState, type DragEvent } from "react";
import { changesOrder, dropNeighbors } from "../lib/card-order";
import { changesPlace } from "../lib/card-state-columns";
import type {
  CardDropSide,
  CardMoveHandler,
  CardPlace,
  CardReorderHandler,
  CardSummary,
} from "../types/card.types";

export type CardDrag = ReturnType<typeof useCardDrag>;

type CardSlot = {
  cardId: string;
  side: CardDropSide;
};

const MOVE = "move";
const DRAG_DATA_FORMAT = "text/plain";

function isLeavingZone({ currentTarget, relatedTarget }: DragEvent<HTMLElement>) {
  return !(relatedTarget instanceof Node && currentTarget.contains(relatedTarget));
}

function sideOf(event: DragEvent<HTMLElement>): CardDropSide {
  const bounds = event.currentTarget.getBoundingClientRect();

  return event.clientY < bounds.top + bounds.height / 2 ? "above" : "below";
}

export function useCardDrag(onDrop: CardMoveHandler, onReorder?: CardReorderHandler) {
  const [draggedCard, setDraggedCard] = useState<CardSummary | null>(null);
  const [targetZoneId, setTargetZoneId] = useState<string | null>(null);
  const [targetSlot, setTargetSlot] = useState<CardSlot | null>(null);

  function stop() {
    setDraggedCard(null);
    setTargetZoneId(null);
    setTargetSlot(null);
  }

  function findCardFor(place: CardPlace) {
    return draggedCard && changesPlace(draggedCard, place) ? draggedCard : null;
  }

  function findReorderedCard(target: CardSummary, place: CardPlace) {
    const isSameCell = draggedCard !== null && !changesPlace(draggedCard, place);

    return onReorder && isSameCell && draggedCard.id !== target.id ? draggedCard : null;
  }

  function startWith(card: CardSummary) {
    return (event: DragEvent<HTMLElement>) => {
      event.dataTransfer.effectAllowed = MOVE;
      event.dataTransfer.setData(DRAG_DATA_FORMAT, card.identifier);
      setDraggedCard(card);
    };
  }

  function hoverOver(zoneId: string, place: CardPlace) {
    return (event: DragEvent<HTMLElement>) => {
      if (!findCardFor(place)) {
        return;
      }

      event.preventDefault();
      event.dataTransfer.dropEffect = MOVE;
      setTargetZoneId(zoneId);
    };
  }

  function leave(event: DragEvent<HTMLElement>) {
    if (isLeavingZone(event)) {
      setTargetZoneId(null);
    }
  }

  function dropIn(place: CardPlace) {
    return (event: DragEvent<HTMLElement>) => {
      const card = findCardFor(place);

      if (!card) {
        return;
      }

      event.preventDefault();
      onDrop(card, place);
      stop();
    };
  }

  function hoverSlot(target: CardSummary, place: CardPlace) {
    return (event: DragEvent<HTMLElement>) => {
      if (!findReorderedCard(target, place)) {
        return;
      }

      event.preventDefault();
      event.dataTransfer.dropEffect = MOVE;
      setTargetSlot({ cardId: target.id, side: sideOf(event) });
    };
  }

  function leaveSlot(event: DragEvent<HTMLElement>) {
    if (isLeavingZone(event)) {
      setTargetSlot(null);
    }
  }

  function dropInSlot(target: CardSummary, cards: CardSummary[], place: CardPlace) {
    return (event: DragEvent<HTMLElement>) => {
      const card = findReorderedCard(target, place);

      if (!card || !onReorder) {
        return;
      }

      event.preventDefault();
      const neighbors = dropNeighbors(cards, card.id, target.id, sideOf(event));

      if (changesOrder(cards, card.id, neighbors)) {
        onReorder(card, neighbors);
      }

      stop();
    };
  }

  return {
    draggedCardId: draggedCard?.id ?? null,
    targetZoneId,
    sourceOf: (card: CardSummary) => ({ onDragStart: startWith(card), onDragEnd: stop }),
    zoneOf: (zoneId: string, place: CardPlace) => ({
      onDragOver: hoverOver(zoneId, place),
      onDragLeave: leave,
      onDrop: dropIn(place),
    }),
    slotOf: (target: CardSummary, cards: CardSummary[], place: CardPlace) => ({
      dropSide: targetSlot?.cardId === target.id ? targetSlot.side : null,
      onDragOver: hoverSlot(target, place),
      onDragLeave: leaveSlot,
      onDrop: dropInSlot(target, cards, place),
    }),
  };
}
