import { useNavigate } from "@tanstack/react-router";
import { ProjectSupportTickets } from "@/features/support-ticket";
import { ButtonLink } from "@/shared/ui/button-link";
import { TextLink } from "@/shared/ui/text-link";

type ProjectSupportTicketsPageProps = {
  projectId: string;
};

export function ProjectSupportTicketsPage({ projectId }: ProjectSupportTicketsPageProps) {
  const navigate = useNavigate();

  return (
    <ProjectSupportTickets
      projectId={projectId}
      renderAddonsLink={project => (
        <ButtonLink
          to="/organizacao/projetos/$projectId/addons"
          params={{ projectId: project.id }}
          variant="secondary"
        >
          Abrir a aba Addons
        </ButtonLink>
      )}
      renderCardLink={(card, boardId) => (
        <TextLink
          to="/projetos/$projectId/boards"
          params={{ projectId }}
          search={{ board: boardId, card: card.cardId }}
        >
          {card.identifier}
        </TextLink>
      )}
      onOpenBoard={boardId =>
        navigate({
          to: "/projetos/$projectId/boards",
          params: { projectId },
          search: { board: boardId },
        })
      }
    />
  );
}
