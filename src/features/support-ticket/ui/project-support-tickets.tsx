import { BrainCircuit } from "lucide-react";
import type { ReactNode } from "react";
import { canAdministerProject, ProjectContent, type Project } from "@/features/project";
import { EmptyState } from "@/shared/ui/empty-state";
import { Notice } from "@/shared/ui/notice";
import { QueryContent } from "@/shared/ui/query-content";
import { Screen } from "@/shared/ui/screen";
import {
  useGetSupportTicketConnection,
  useGetSupportTicketIntegration,
} from "../api/support-ticket.queries";
import type {
  SupportTicketCard,
  SupportTicketIntegration,
} from "../model/types/support-ticket.types";
import { SupportTicketConnectionBar } from "./support-ticket-connection-bar";
import { SupportTicketSignInForm } from "./support-ticket-sign-in-form";
import { SupportTicketWorkspace } from "./support-ticket-workspace";

type SupportTicketLinks = {
  renderCardLink: (card: SupportTicketCard, boardId: string) => ReactNode;
  onOpenBoard: (boardId: string) => void;
};

type ProjectSupportTicketsProps = SupportTicketLinks & {
  projectId: string;
  renderAddonsLink: (project: Project) => ReactNode;
};

type SupportTicketConnectionContentProps = SupportTicketLinks & {
  integration: SupportTicketIntegration;
};

function SupportTicketConnectionContent({
  integration,
  renderCardLink,
  onOpenBoard,
}: SupportTicketConnectionContentProps) {
  const connection = useGetSupportTicketConnection();

  return (
    <QueryContent
      query={connection}
      loadingLabel="Carregando a conexão com o Megabrain…"
      errorTitle="Não foi possível carregar a conexão com o Megabrain"
    >
      {current =>
        current ? (
          <>
            <SupportTicketConnectionBar connection={current} />
            <SupportTicketWorkspace
              projectId={integration.projectId}
              renderCardLink={card => renderCardLink(card, integration.boardId)}
              onOpenBoard={onOpenBoard}
            />
          </>
        ) : (
          <SupportTicketSignInForm />
        )
      }
    </QueryContent>
  );
}

function SupportTicketIntegrationContent({
  project,
  renderAddonsLink,
  ...links
}: Omit<ProjectSupportTicketsProps, "projectId"> & { project: Project }) {
  const integration = useGetSupportTicketIntegration(project.id);

  return (
    <QueryContent
      query={integration}
      loadingLabel="Carregando o addon do Megabrain…"
      errorTitle="Não foi possível carregar o addon do Megabrain"
    >
      {enabled =>
        enabled ? (
          <SupportTicketConnectionContent integration={enabled} {...links} />
        ) : (
          <EmptyState
            icon={<BrainCircuit className="size-6" />}
            title="O addon do Megabrain não está habilitado"
            description="Habilite o addon na aba Addons das configurações do projeto para trazer os chamados do time."
            action={renderAddonsLink(project)}
          />
        )
      }
    </QueryContent>
  );
}

export function ProjectSupportTickets({ projectId, ...links }: ProjectSupportTicketsProps) {
  return (
    <ProjectContent projectId={projectId}>
      {project => (
        <Screen isWide title="Chamados do Megabrain">
          {canAdministerProject(project) ? (
            <SupportTicketIntegrationContent project={project} {...links} />
          ) : (
            <Notice>Só quem administra o projeto usa o addon do Megabrain.</Notice>
          )}
        </Screen>
      )}
    </ProjectContent>
  );
}
