import type { ReactNode } from "react";
import { canAdministerProject, useListProjects } from "@/features/project";
import { useGetSupportTicketIntegration } from "../api/support-ticket.queries";

type SupportTicketAddonGateProps = {
  projectId: string;
  children: ReactNode;
};

export function SupportTicketAddonGate({ projectId, children }: SupportTicketAddonGateProps) {
  const projects = useListProjects();
  const project = projects.data?.find(candidate => candidate.id === projectId);
  const canAdminister = project !== undefined && canAdministerProject(project);
  const integration = useGetSupportTicketIntegration(projectId, { enabled: canAdminister });

  return canAdminister && integration.data ? children : null;
}
