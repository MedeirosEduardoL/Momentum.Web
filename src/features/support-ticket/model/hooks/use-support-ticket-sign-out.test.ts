import { act, renderHook, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { networkFailure } from "@/test/api-errors";
import { createQueryWrapper } from "@/test/query-wrapper";
import { supportTicketKeys } from "../../api/support-ticket-api-keys";
import { disconnectSupportTicketSource } from "../../api/support-ticket.service";
import { useSupportTicketSignOut } from "./use-support-ticket-sign-out";

vi.mock("../../api/support-ticket.service");
vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

function renderSignOut() {
  const { queryClient, wrapper } = createQueryWrapper();
  const invalidateQueries = vi.spyOn(queryClient, "invalidateQueries");
  const { result } = renderHook(() => useSupportTicketSignOut(), { wrapper });

  return { result, invalidateQueries };
}

beforeEach(() => {
  vi.mocked(disconnectSupportTicketSource).mockReset().mockResolvedValue();
  vi.mocked(toast.error).mockClear();
});

describe("useSupportTicketSignOut", () => {
  it("sai do Megabrain e relê a conexão", async () => {
    const { result, invalidateQueries } = renderSignOut();

    act(() => result.current.signOut());

    await waitFor(() =>
      expect(invalidateQueries).toHaveBeenCalledWith({
        queryKey: supportTicketKeys.connection(),
      })
    );
    expect(disconnectSupportTicketSource).toHaveBeenCalled();
  });

  it("avisa quando não consegue sair", async () => {
    vi.mocked(disconnectSupportTicketSource).mockRejectedValue(networkFailure);
    const { result } = renderSignOut();

    act(() => result.current.signOut());

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        "Não foi possível falar com o servidor. Verifique a conexão e tente de novo."
      )
    );
  });
});
