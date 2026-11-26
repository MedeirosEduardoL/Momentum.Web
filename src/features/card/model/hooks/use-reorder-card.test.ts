import { act, renderHook } from "@testing-library/react";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiError } from "@/test/api-errors";
import type { CardNeighbors, CardPlacer, CardSummary } from "../types/card.types";
import { useReorderCard } from "./use-reorder-card";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

const card = { id: "card-1" } as CardSummary;
const neighbors: CardNeighbors = { aboveCardId: "card-2", belowCardId: null };
const onPlace = vi.fn<CardPlacer>();
const onPlaced = vi.fn<() => Promise<unknown>>();

beforeEach(() => {
  onPlace.mockReset().mockResolvedValue(undefined);
  onPlaced.mockReset().mockResolvedValue(undefined);
  vi.mocked(toast.error).mockClear();
});

describe("useReorderCard", () => {
  it("grava a posição e só depois relê as colunas e esquece a posição pendente", async () => {
    let finishPlacing: () => void = () => undefined;
    onPlace.mockReturnValue(new Promise(resolve => (finishPlacing = () => resolve(undefined))));
    const { result } = renderHook(() => useReorderCard(onPlace, onPlaced));

    act(() => result.current.reorder?.(card, neighbors));

    expect(onPlace).toHaveBeenCalledWith("card-1", neighbors);
    expect(result.current.pendingPlacement).toEqual({ cardId: "card-1", ...neighbors });
    expect(onPlaced).not.toHaveBeenCalled();

    await act(async () => finishPlacing());

    expect(onPlaced).toHaveBeenCalledTimes(1);
    expect(result.current.pendingPlacement).toBeNull();
  });

  it("com a posição recusada, avisa e relê as colunas do mesmo jeito", async () => {
    onPlace.mockRejectedValue(
      apiError(
        422,
        "BoardCardNeighborInvalid",
        "O card só pode ficar entre outros cards da mesma coluna."
      )
    );
    const { result } = renderHook(() => useReorderCard(onPlace, onPlaced));

    await act(async () => result.current.reorder?.(card, neighbors));

    expect(toast.error).toHaveBeenCalled();
    expect(onPlaced).toHaveBeenCalledTimes(1);
    expect(result.current.pendingPlacement).toBeNull();
  });

  it("sem quem grave a ordem, não oferece reordenar", () => {
    const { result } = renderHook(() => useReorderCard(undefined, onPlaced));

    expect(result.current.reorder).toBeUndefined();
  });
});
