import { ProjectContent } from "@/features/project";
import { SupportTicketAddonSettings } from "@/features/support-ticket";
import { TextLink } from "@/shared/ui/text-link";

type ProjectAddonsPageProps = {
  projectId: string;
};

export function ProjectAddonsPage({ projectId }: ProjectAddonsPageProps) {
  return (
    <div className="flex flex-1 flex-col gap-4">
      <div>
        <TextLink to="/organizacao/projetos" className="text-sm">
          Voltar para os projetos
        </TextLink>
      </div>
      <ProjectContent projectId={projectId}>
        {project => <SupportTicketAddonSettings project={project} />}
      </ProjectContent>
    </div>
  );
}
