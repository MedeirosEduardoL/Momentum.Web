import { createRoute, lazyRouteComponent, useParams, type AnyRoute } from "@tanstack/react-router";
import { withPagePreload } from "./with-page-preload";

const ProjectSupportTicketsPage = lazyRouteComponent(() =>
  import("@/pages/support-ticket").then(module => ({ default: module.ProjectSupportTicketsPage }))
);

function ProjectSupportTicketsRoute() {
  const { projectId } = useParams({ from: "/member/projetos/$projectId/chamados" });

  return <ProjectSupportTicketsPage projectId={projectId} />;
}

export function createSupportTicketRoutes<TMemberRoute extends AnyRoute>(
  memberRoute: TMemberRoute
) {
  const projectSupportTicketsRoute = createRoute({
    getParentRoute: () => memberRoute,
    path: "/projetos/$projectId/chamados",
    component: withPagePreload(ProjectSupportTicketsRoute, ProjectSupportTicketsPage),
  });

  return { projectSupportTicketsRoute };
}
