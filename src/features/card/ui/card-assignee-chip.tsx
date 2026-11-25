import { NO_ASSIGNEE_OPTION } from "../model/lib/card-options";
import type { CardAssignee } from "../model/types/card.types";
import { CardAssigneeAvatar } from "./card-assignee-avatar";

type CardAssigneeChipProps = {
  assignee: CardAssignee | null;
};

export function CardAssigneeChip({ assignee }: CardAssigneeChipProps) {
  const name = assignee?.name ?? NO_ASSIGNEE_OPTION.label;

  return (
    <span className="flex min-w-0 items-center gap-1.5 text-sm text-ink-muted">
      <CardAssigneeAvatar name={assignee?.name} />
      {assignee && <span className="sr-only">Responsável: </span>}
      <span className="truncate" title={name}>
        {name}
      </span>
    </span>
  );
}
