import { LogOut } from "lucide-react";
import { formatDateTime } from "@/shared/lib/format-date";
import { Button } from "@/shared/ui/button";
import { useSupportTicketSignOut } from "../model/hooks/use-support-ticket-sign-out";
import type { SupportTicketConnection } from "../model/types/support-ticket.types";

type SupportTicketConnectionBarProps = {
  connection: SupportTicketConnection;
};

export function SupportTicketConnectionBar({ connection }: SupportTicketConnectionBarProps) {
  const { signOut, isSigningOut } = useSupportTicketSignOut();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-ink-muted">
        Conectado ao Megabrain como <span className="font-medium text-ink">{connection.name}</span>{" "}
        ({connection.email}), até {formatDateTime(connection.expiresAt)}.
      </p>
      <Button variant="ghost" size="sm" isLoading={isSigningOut} onClick={signOut}>
        {!isSigningOut && <LogOut aria-hidden />}
        Sair do Megabrain
      </Button>
    </div>
  );
}
