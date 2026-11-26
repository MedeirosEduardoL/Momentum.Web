import type { CardPlacer } from "@/features/card";
import { usePlaceBoardCardMutation } from "../../api/board.mutations";

export function usePlaceBoardCard(boardId: string): CardPlacer {
  const placement = usePlaceBoardCardMutation();

  return (cardId, neighbors) => placement.mutateAsync({ boardId, cardId, ...neighbors });
}
