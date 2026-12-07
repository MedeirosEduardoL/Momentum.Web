import type { SupportTicket } from "../types/support-ticket.types";

export const SUPPORT_TICKET_IMPORT_LIMIT = 50;

export function isSelectable(ticket: SupportTicket) {
  return ticket.card === null;
}

export function isSelectionFull(selected: string[]) {
  return selected.length >= SUPPORT_TICKET_IMPORT_LIMIT;
}

export function canToggle(ticket: SupportTicket, selected: string[]) {
  return isSelectable(ticket) && (selected.includes(ticket.number) || !isSelectionFull(selected));
}

export function keepSelectable(selected: string[], tickets: SupportTicket[]) {
  const selectable = new Set(tickets.filter(isSelectable).map(ticket => ticket.number));

  return selected.filter(ticketNumber => selectable.has(ticketNumber));
}

export function toggleSelection(selected: string[], ticketNumber: string) {
  if (selected.includes(ticketNumber)) {
    return selected.filter(chosen => chosen !== ticketNumber);
  }

  return isSelectionFull(selected) ? selected : [...selected, ticketNumber];
}
