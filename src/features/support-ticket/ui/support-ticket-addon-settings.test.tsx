import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Project } from "@/features/project";
import { createQueryWrapper } from "@/test/query-wrapper";
import {
  disableSupportTicketIntegration,
  enableSupportTicketIntegration,
  getSupportTicketIntegration,
} from "../api/support-ticket.service";
import { SupportTicketAddonSettings } from "./support-ticket-addon-settings";

vi.mock("../api/support-ticket.service");
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const integration = {
  projectId: "project-1",
  boardId: "board-9",
  enabledAt: "2026-12-07T09:00:00Z",
};
const administered: Project = {
  id: "project-1",
  name: "Momentum",
  key: "MOM",
  role: "administrator",
};

function renderSettings(project = administered) {
  render(<SupportTicketAddonSettings project={project} />, {
    wrapper: createQueryWrapper().wrapper,
  });

  return userEvent.setup();
}

beforeEach(() => {
  vi.mocked(getSupportTicketIntegration).mockReset().mockResolvedValue(null);
  vi.mocked(enableSupportTicketIntegration).mockReset().mockResolvedValue(integration);
  vi.mocked(disableSupportTicketIntegration).mockReset().mockResolvedValue();
});

describe("SupportTicketAddonSettings", () => {
  it("habilita o addon do Megabrain", async () => {
    const user = renderSettings();

    await user.click(await screen.findByRole("button", { name: "Habilitar" }));

    await waitFor(() => expect(enableSupportTicketIntegration).toHaveBeenCalled());
    expect(vi.mocked(enableSupportTicketIntegration).mock.calls[0][0]).toBe("project-1");
  });

  it("só desabilita depois da confirmação, contando o que continua", async () => {
    vi.mocked(getSupportTicketIntegration).mockResolvedValue(integration);
    const user = renderSettings();

    await user.click(await screen.findByRole("button", { name: "Desabilitar" }));
    const dialog = within(
      await screen.findByRole("dialog", { name: "Desabilitar o addon do Megabrain?" })
    );

    expect(
      dialog.getByText(
        "Os chamados atualizados saem do Momentum. O board Movidesk - Megabrain e os cards criados continuam."
      )
    ).toBeVisible();
    expect(disableSupportTicketIntegration).not.toHaveBeenCalled();

    await user.click(dialog.getByRole("button", { name: "Desabilitar" }));

    await waitFor(() => expect(disableSupportTicketIntegration).toHaveBeenCalled());
  });

  it("avisa quem não administra o projeto, sem perguntar pelo addon", () => {
    renderSettings({ ...administered, role: "member" });

    expect(
      screen.getByText("Só quem administra o projeto habilita e desabilita addons.")
    ).toBeVisible();
    expect(getSupportTicketIntegration).not.toHaveBeenCalled();
  });
});
