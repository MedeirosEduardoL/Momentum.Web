import type { components } from "@/shared/api/generated/openapi";

type Schemas = components["schemas"];

export type SupportTicketStatus = Schemas["SupportTicketStatus"];
export type SupportTicketPriority = Schemas["SupportTicketPriority"];

export type SupportTicketIntegration = {
  projectId: string;
  boardId: string;
  enabledAt: string;
};

export type SupportTicketConnection = {
  name: string;
  email: string;
  expiresAt: string;
};

export type SupportTicketCredentials = {
  login: string;
  password: string;
};

export type SupportTicketOwner = {
  userId: string;
  name: string;
};

export type SupportTicketCard = {
  cardId: string;
  identifier: string;
  isArchived: boolean;
};

export type SupportTicket = {
  number: string;
  subject: string;
  status: SupportTicketStatus;
  statusLabel: string;
  priority: SupportTicketPriority | null;
  priorityLabel: string | null;
  serviceName: string | null;
  requesterName: string | null;
  owner: SupportTicketOwner | null;
  openedAt: string | null;
  url: string | null;
  isNew: boolean;
  card: SupportTicketCard | null;
};

export type SupportTicketList = {
  refreshedAt: string | null;
  memberCount: number;
  matchedMemberCount: number;
  tickets: SupportTicket[];
};

export type SupportTicketImport = {
  projectId: string;
  ticketNumbers: string[];
};

export type ImportedSupportTicketCard = {
  ticketNumber: string;
  cardId: string;
  identifier: string;
  isCreated: boolean;
};

export type SupportTicketImportResult = {
  boardId: string;
  cards: ImportedSupportTicketCard[];
};
