import { hasErrorCode } from "@/shared/api/api-error";

export const INTEGRATION_NOT_FOUND = "SupportTicketIntegrationNotFound";

const CONNECTION_LOST_CODES = ["SupportTicketSessionExpired", "SupportTicketConnectionRequired"];

export function isConnectionLost(error: unknown) {
  return CONNECTION_LOST_CODES.some(code => hasErrorCode(error, code));
}

export function isIntegrationMissing(error: unknown) {
  return hasErrorCode(error, INTEGRATION_NOT_FOUND);
}
