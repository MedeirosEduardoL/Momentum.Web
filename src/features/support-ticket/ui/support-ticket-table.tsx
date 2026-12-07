import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { formatDate } from "@/shared/lib/format-date";
import { Badge } from "@/shared/ui/badge";
import { CheckboxField } from "@/shared/ui/checkbox-field";
import { ExternalTextLink } from "@/shared/ui/external-text-link";
import { canToggle } from "../model/lib/support-ticket-selection";
import type { SupportTicket, SupportTicketCard } from "../model/types/support-ticket.types";

type SupportTicketTableProps = {
  tickets: SupportTicket[];
  selected: string[];
  isBusy: boolean;
  onToggle: (ticketNumber: string) => void;
  renderCardLink: (card: SupportTicketCard) => ReactNode;
};

type SupportTicketRowProps = Omit<SupportTicketTableProps, "tickets" | "selected"> & {
  ticket: SupportTicket;
  isSelected: boolean;
  isTogglable: boolean;
};

const WIDE_SCREEN_ONLY = "max-xl:hidden";
const CELL = "px-3 py-2 align-middle";
const SECONDARY_CELL = `${CELL} text-sm whitespace-nowrap text-ink-muted`;
const WIDE_SCREEN_CELL = `${SECONDARY_CELL} ${WIDE_SCREEN_ONLY}`;
const NOT_INFORMED = "Não informado";
const COLUMNS = ["Chamado", "Assunto", "Responsável", "Status", "Urgência", "Aberto em", "Card"];
const WIDE_SCREEN_COLUMNS = new Set(["Status", "Urgência", "Aberto em"]);

function SupportTicketCardCell({ ticket, renderCardLink }: SupportTicketRowProps) {
  if (ticket.card) {
    return (
      <span className="flex items-center gap-2 font-mono text-sm">
        {renderCardLink(ticket.card)}
        {ticket.card.isArchived && <Badge>Arquivado</Badge>}
      </span>
    );
  }

  return ticket.isNew ? <Badge tone="info">Novo</Badge> : null;
}

function SupportTicketRow(props: SupportTicketRowProps) {
  const { ticket, isSelected, isTogglable, isBusy, onToggle } = props;

  return (
    <tr className="border-b border-line last:border-b-0">
      <td className={CELL}>
        <CheckboxField
          isLabelHidden
          label={`Escolher o chamado ${ticket.number}`}
          checked={isSelected}
          disabled={isBusy || !isTogglable}
          onChange={() => onToggle(ticket.number)}
        />
      </td>
      <td className={`${CELL} font-mono text-sm whitespace-nowrap`}>
        <ExternalTextLink href={ticket.url}>{ticket.number}</ExternalTextLink>
      </td>
      <td className={`${CELL} w-full break-words`}>{ticket.subject}</td>
      <td className={SECONDARY_CELL}>{ticket.owner?.name ?? "Sem responsável"}</td>
      <td className={WIDE_SCREEN_CELL}>{ticket.statusLabel}</td>
      <td className={WIDE_SCREEN_CELL}>{ticket.priorityLabel ?? NOT_INFORMED}</td>
      <td className={`${WIDE_SCREEN_CELL} tabular-nums`}>
        {ticket.openedAt ? formatDate(ticket.openedAt) : NOT_INFORMED}
      </td>
      <td className={`${CELL} whitespace-nowrap`}>
        <SupportTicketCardCell {...props} />
      </td>
    </tr>
  );
}

export function SupportTicketTable({ tickets, selected, ...rowProps }: SupportTicketTableProps) {
  return (
    <div className="panel overflow-x-auto">
      <table className="w-full min-w-3xl border-collapse text-left">
        <thead>
          <tr className="border-b border-line text-xs text-ink-subtle">
            <th scope="col" className="px-3 py-2 font-medium">
              <span className="sr-only">Escolher</span>
            </th>
            {COLUMNS.map(column => (
              <th
                key={column}
                scope="col"
                className={cn(
                  "px-3 py-2 font-medium",
                  WIDE_SCREEN_COLUMNS.has(column) && WIDE_SCREEN_ONLY
                )}
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tickets.map(ticket => (
            <SupportTicketRow
              key={ticket.number}
              ticket={ticket}
              isSelected={selected.includes(ticket.number)}
              isTogglable={canToggle(ticket, selected)}
              {...rowProps}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
