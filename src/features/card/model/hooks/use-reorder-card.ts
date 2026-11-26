import { useState } from "react";
import { toastApiError } from "@/shared/api/toast-api-error";
import type {
  CardNeighbors,
  CardPlacement,
  CardPlacer,
  CardReorderHandler,
  CardSummary,
} from "../types/card.types";

export function useReorderCard(onPlace: CardPlacer | undefined, onPlaced: () => Promise<unknown>) {
  const [pendingPlacement, setPendingPlacement] = useState<CardPlacement | null>(null);

  async function place(placer: CardPlacer, card: CardSummary, neighbors: CardNeighbors) {
    if (pendingPlacement) {
      return;
    }

    setPendingPlacement({ cardId: card.id, ...neighbors });
    await placer(card.id, neighbors).catch(toastApiError);
    await onPlaced().finally(() => setPendingPlacement(null));
  }

  const reorder: CardReorderHandler | undefined = onPlace
    ? (card, neighbors) => void place(onPlace, card, neighbors)
    : undefined;

  return { reorder, pendingPlacement };
}
