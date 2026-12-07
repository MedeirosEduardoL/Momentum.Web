import { act, renderHook, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiError } from "@/test/api-errors";
import { createQueryWrapper } from "@/test/query-wrapper";
import { supportTicketKeys } from "../../api/support-ticket-api-keys";
import {
  disableSupportTicketIntegration,
  enableSupportTicketIntegration,
} from "../../api/support-ticket.service";
import { useSupportTicketIntegrationActions } from "./use-support-ticket-integration-actions";

vi.mock("../../api/support-ticket.service");
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

function renderActions() {
  const { queryClient, wrapper } = createQueryWrapper();
  const invalidateQueries = vi.spyOn(queryClient, "invalidateQueries");
  const { result } = renderHook(() => useSupportTicketIntegrationActions("project-1"), {
    wrapper,
  });

  return { result, invalidateQueries };
}

beforeEach(() => {
  vi.mocked(enableSupportTicketIntegration).mockReset().mockResolvedValue({
    projectId: "project-1",
    boardId: "board-9",
    enabledAt: "2026-12-07T09:00:00Z",
  });
  vi.mocked(disableSupportTicketIntegration).mockReset().mockResolvedValue();
  vi.mocked(toast.error).mockClear();
  vi.mocked(toast.success).mockClear();
});

describe("useSupportTicketIntegrationActions", () => {
  it("habilita o addon, avisa do board criado e relê tudo", async () => {
    const { result, invalidateQueries } = renderActions();

    act(() => result.current.enable());

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith(
        "Addon do Megabrain habilitado, com o board Movidesk - Megabrain."
      )
    );
    expect(enableSupportTicketIntegration).toHaveBeenCalledWith("project-1", expect.anything());
    expect(invalidateQueries).toHaveBeenCalledWith();
  });

  it("avisa quando o Core recusa habilitar", async () => {
    vi.mocked(enableSupportTicketIntegration).mockRejectedValue(
      apiError(403, "ProjectAccessDenied", "Só quem administra o projeto habilita addons.")
    );
    const { result } = renderActions();

    act(() => result.current.enable());

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Só quem administra o projeto habilita addons.")
    );
  });

  it("desabilita o addon e relê o que é dos chamados", async () => {
    const { result, invalidateQueries } = renderActions();

    await act(() => result.current.disable());

    expect(disableSupportTicketIntegration).toHaveBeenCalledWith("project-1", expect.anything());
    expect(toast.success).toHaveBeenCalledWith("Addon do Megabrain desabilitado.");
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: supportTicketKeys.all });
  });

  it("avisa quando o Core recusa desabilitar", async () => {
    vi.mocked(disableSupportTicketIntegration).mockRejectedValue(
      apiError(404, "ProjectNotFound", "Projeto não encontrado.")
    );
    const { result } = renderActions();

    await act(() => result.current.disable());

    expect(toast.error).toHaveBeenCalledWith("Projeto não encontrado.");
    expect(toast.success).not.toHaveBeenCalled();
  });
});
