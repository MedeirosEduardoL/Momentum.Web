import { BrainCircuit } from "lucide-react";
import { canAdministerProject, type Project } from "@/features/project";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { ConfirmButton } from "@/shared/ui/confirm-button";
import { Notice } from "@/shared/ui/notice";
import { QueryContent } from "@/shared/ui/query-content";
import { Section } from "@/shared/ui/section";
import { useGetSupportTicketIntegration } from "../api/support-ticket.queries";
import { useSupportTicketIntegrationActions } from "../model/hooks/use-support-ticket-integration-actions";
import { SUPPORT_TICKET_BOARD_NAME } from "../model/lib/support-ticket-description";

type SupportTicketAddonSettingsProps = {
  project: Project;
};

const ADDON_DESCRIPTION = `Traz os chamados do Movidesk abertos para as pessoas do time, pelo Megabrain, para você escolher quais viram cards no board ${SUPPORT_TICKET_BOARD_NAME}.`;
const DISABLE_CONSEQUENCE = `Os chamados atualizados saem do Momentum. O board ${SUPPORT_TICKET_BOARD_NAME} e os cards criados continuam.`;

function SupportTicketAddonItem({ projectId }: { projectId: string }) {
  const integration = useGetSupportTicketIntegration(projectId);
  const actions = useSupportTicketIntegrationActions(projectId);

  return (
    <QueryContent
      query={integration}
      loadingLabel="Carregando os addons…"
      errorTitle="Não foi possível carregar os addons"
    >
      {enabled => (
        <ul className="panel flex flex-col divide-y divide-line">
          <li className="flex flex-wrap items-center gap-4 px-4 py-3">
            <BrainCircuit aria-hidden className="size-4 shrink-0 text-ink-subtle" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="flex items-center gap-2 font-medium">
                Megabrain
                {enabled && <Badge tone="success">Habilitado</Badge>}
              </span>
              <p className="text-sm text-ink-muted">{ADDON_DESCRIPTION}</p>
            </div>
            {enabled ? (
              <ConfirmButton
                title="Desabilitar o addon do Megabrain?"
                description={DISABLE_CONSEQUENCE}
                confirmLabel="Desabilitar"
                onConfirm={actions.disable}
              >
                Desabilitar
              </ConfirmButton>
            ) : (
              <Button size="sm" isLoading={actions.isEnabling} onClick={actions.enable}>
                Habilitar
              </Button>
            )}
          </li>
        </ul>
      )}
    </QueryContent>
  );
}

export function SupportTicketAddonSettings({ project }: SupportTicketAddonSettingsProps) {
  return (
    <Section
      title={`Addons de ${project.name}`}
      description="Recursos opcionais que ligam o projeto a aplicações de fora. Cada addon habilitado ganha um botão na navegação lateral para quem administra o projeto."
    >
      {canAdministerProject(project) ? (
        <SupportTicketAddonItem projectId={project.id} />
      ) : (
        <Notice>Só quem administra o projeto habilita e desabilita addons.</Notice>
      )}
    </Section>
  );
}
