import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useListProjects, type Project } from "@/features/project";
import { createQueryWrapper } from "@/test/query-wrapper";
import { useGetSupportTicketIntegration } from "../api/support-ticket.queries";
import { getSupportTicketIntegration } from "../api/support-ticket.service";
import { SupportTicketAddonGate } from "./support-ticket-addon-gate";

vi.mock("../api/support-ticket.service");
vi.mock("@/features/project", async importOriginal => ({
  ...(await importOriginal<typeof import("@/features/project")>()),
  useListProjects: vi.fn(),
}));

type ProjectsResult = ReturnType<typeof useListProjects>;

const integration = {
  projectId: "project-1",
  boardId: "board-9",
  enabledAt: "2026-12-07T09:00:00Z",
};

function withRole(role: Project["role"]) {
  const projects: Project[] = [{ id: "project-1", name: "Momentum", key: "MOM", role }];
  vi.mocked(useListProjects).mockReturnValue({ data: projects } as ProjectsResult);
}

function IntegrationStatus() {
  const { status } = useGetSupportTicketIntegration("project-1", { enabled: false });

  return <output>{status}</output>;
}

function renderGate() {
  render(
    <>
      <SupportTicketAddonGate projectId="project-1">
        <a href="/projetos/project-1/chamados">Megabrain</a>
      </SupportTicketAddonGate>
      <IntegrationStatus />
    </>,
    { wrapper: createQueryWrapper().wrapper }
  );
}

beforeEach(() => {
  vi.mocked(getSupportTicketIntegration).mockReset().mockResolvedValue(integration);
});

describe("SupportTicketAddonGate", () => {
  it("mostra o atalho a quem administra o projeto com o addon habilitado", async () => {
    withRole("administrator");

    renderGate();

    expect(await screen.findByRole("link", { name: "Megabrain" })).toBeVisible();
    expect(getSupportTicketIntegration).toHaveBeenCalledWith("project-1");
  });

  it("não mostra o atalho quando o addon não está habilitado", async () => {
    vi.mocked(getSupportTicketIntegration).mockResolvedValue(null);
    withRole("administrator");

    renderGate();

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("success"));
    expect(screen.queryByRole("link", { name: "Megabrain" })).toBeNull();
  });

  it("nem pergunta pelo addon a quem só é membro do projeto", () => {
    withRole("member");

    renderGate();

    expect(screen.queryByRole("link", { name: "Megabrain" })).toBeNull();
    expect(getSupportTicketIntegration).not.toHaveBeenCalled();
  });
});
