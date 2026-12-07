import { hasErrorCode } from "@/shared/api/api-error";
import { api } from "@/shared/api/client";
import { fillPath } from "@/shared/api/fill-path";
import type { components, paths } from "@/shared/api/generated/openapi";
import { INTEGRATION_NOT_FOUND } from "../model/lib/support-ticket-errors";
import type {
  SupportTicket,
  SupportTicketConnection,
  SupportTicketCredentials,
  SupportTicketImport,
  SupportTicketImportResult,
  SupportTicketIntegration,
  SupportTicketList,
} from "../model/types/support-ticket.types";

type Schemas = components["schemas"];
type IntegrationDto = Schemas["SupportTicketIntegrationResponseDto"];
type ConnectionDto = Schemas["SupportTicketConnectionResponseDto"];
type TicketDto = Schemas["SupportTicketResponseDto"];
type TicketListDto = Schemas["SupportTicketListResponseDto"];
type ImportDto = Schemas["SupportTicketImportResponseDto"];
type TicketListParams = NonNullable<paths["/api/v1/support-tickets"]["get"]["parameters"]["query"]>;

const CONNECTION_PATH = "/api/v1/support-ticket-connections/me" satisfies keyof paths;
const TICKETS_PATH = "/api/v1/support-tickets" satisfies keyof paths;
const REFRESHES_PATH = "/api/v1/support-ticket-refreshes" satisfies keyof paths;
const IMPORTS_PATH = "/api/v1/support-ticket-imports" satisfies keyof paths;
const CONNECTION_NOT_FOUND = "SupportTicketConnectionNotFound";
const SOURCE_TIMEOUT_MS = 60_000;

function integrationPath(projectId: string) {
  return fillPath("/api/v1/support-ticket-integrations/{projectId}", { projectId });
}

async function nullWhenMissing<TValue>(code: string, read: () => Promise<TValue>) {
  try {
    return await read();
  } catch (error) {
    if (hasErrorCode(error, code)) {
      return null;
    }

    throw error;
  }
}

function toIntegration(dto: IntegrationDto): SupportTicketIntegration {
  return { projectId: dto.project_id, boardId: dto.board_id, enabledAt: dto.enabled_at };
}

function toConnection(dto: ConnectionDto): SupportTicketConnection {
  return { name: dto.name, email: dto.email, expiresAt: dto.expires_at };
}

function toSupportTicket(dto: TicketDto): SupportTicket {
  return {
    number: dto.number,
    subject: dto.subject,
    status: dto.status,
    statusLabel: dto.status_label,
    priority: dto.priority,
    priorityLabel: dto.priority_label,
    serviceName: dto.service_name,
    requesterName: dto.requester_name,
    owner: dto.owner && { userId: dto.owner.user_id, name: dto.owner.name },
    openedAt: dto.opened_at,
    url: dto.url,
    isNew: dto.is_new,
    card: dto.card && {
      cardId: dto.card.card_id,
      identifier: dto.card.identifier,
      isArchived: dto.card.is_archived,
    },
  };
}

function toSupportTicketList(dto: TicketListDto): SupportTicketList {
  return {
    refreshedAt: dto.refreshed_at,
    memberCount: dto.member_count,
    matchedMemberCount: dto.matched_member_count,
    tickets: dto.tickets.map(toSupportTicket),
  };
}

function toImportResult(dto: ImportDto): SupportTicketImportResult {
  return {
    boardId: dto.board_id,
    cards: dto.cards.map(card => ({
      ticketNumber: card.ticket_number,
      cardId: card.card_id,
      identifier: card.identifier,
      isCreated: card.created,
    })),
  };
}

export function getSupportTicketIntegration(
  projectId: string
): Promise<SupportTicketIntegration | null> {
  return nullWhenMissing(INTEGRATION_NOT_FOUND, async () => {
    const response = await api.get<IntegrationDto>(integrationPath(projectId));

    return toIntegration(response.data);
  });
}

export async function enableSupportTicketIntegration(
  projectId: string
): Promise<SupportTicketIntegration> {
  const response = await api.put<IntegrationDto>(integrationPath(projectId));

  return toIntegration(response.data);
}

export async function disableSupportTicketIntegration(projectId: string): Promise<void> {
  await api.delete(integrationPath(projectId));
}

export function getSupportTicketConnection(): Promise<SupportTicketConnection | null> {
  return nullWhenMissing(CONNECTION_NOT_FOUND, async () => {
    const response = await api.get<ConnectionDto>(CONNECTION_PATH);

    return toConnection(response.data);
  });
}

export async function connectSupportTicketSource(
  credentials: SupportTicketCredentials
): Promise<SupportTicketConnection> {
  const payload: Schemas["SetSupportTicketConnectionRequestDto"] = credentials;
  const response = await api.put<ConnectionDto>(CONNECTION_PATH, payload, {
    timeout: SOURCE_TIMEOUT_MS,
  });

  return toConnection(response.data);
}

export async function disconnectSupportTicketSource(): Promise<void> {
  await api.delete(CONNECTION_PATH);
}

export async function listSupportTickets(projectId: string): Promise<SupportTicketList> {
  const params: TicketListParams = { project_id: projectId };
  const response = await api.get<TicketListDto>(TICKETS_PATH, { params });

  return toSupportTicketList(response.data);
}

export async function refreshSupportTickets(projectId: string): Promise<SupportTicketList> {
  const payload: Schemas["CreateSupportTicketRefreshRequestDto"] = { project_id: projectId };
  const response = await api.post<TicketListDto>(REFRESHES_PATH, payload, {
    timeout: SOURCE_TIMEOUT_MS,
  });

  return toSupportTicketList(response.data);
}

export async function importSupportTickets({
  projectId,
  ticketNumbers,
}: SupportTicketImport): Promise<SupportTicketImportResult> {
  const payload: Schemas["CreateSupportTicketImportRequestDto"] = {
    project_id: projectId,
    ticket_numbers: ticketNumbers,
  };
  const response = await api.post<ImportDto>(IMPORTS_PATH, payload);

  return toImportResult(response.data);
}
