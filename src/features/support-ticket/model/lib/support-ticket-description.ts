import { formatCount } from "@/shared/lib/format-count";
import { formatDateTime } from "@/shared/lib/format-date";
import type { SupportTicketImportResult, SupportTicketList } from "../types/support-ticket.types";

export const SUPPORT_TICKET_BOARD_NAME = "Movidesk - Megabrain";

export function describeRefresh({ refreshedAt }: SupportTicketList) {
  return refreshedAt ? `Atualizado ${formatDateTime(refreshedAt)}` : "Ainda não atualizado";
}

export function describeMatchedMembers({ memberCount, matchedMemberCount }: SupportTicketList) {
  const team = memberCount === 1 ? "1 pessoa do time tem" : `${memberCount} pessoas do time têm`;

  return `${matchedMemberCount} de ${team} conta no Megabrain com o mesmo e-mail.`;
}

function describeCreated(created: number) {
  const verb = created === 1 ? "criado" : "criados";

  return `${formatCount(created, "card")} ${verb} no board ${SUPPORT_TICKET_BOARD_NAME}.`;
}

function describeAlreadyLinked(linked: number) {
  return linked === 1 ? "1 chamado já tinha card." : `${linked} chamados já tinham card.`;
}

export function describeImport({ cards }: SupportTicketImportResult) {
  const created = cards.filter(card => card.isCreated).length;
  const linked = cards.length - created;
  const parts = [
    ...(created > 0 ? [describeCreated(created)] : []),
    ...(linked > 0 ? [describeAlreadyLinked(linked)] : []),
  ];

  return parts.join(" ");
}
