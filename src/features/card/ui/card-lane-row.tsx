import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import type { SelectOption } from "@/shared/ui/select-field";
import type { CardDrag } from "../model/hooks/use-card-drag";
import { stepNeighbors } from "../model/lib/card-order";
import { describeLaneCount } from "../model/lib/card-state-columns";
import type {
  CardLane,
  CardMoveHandler,
  CardPlace,
  CardReorderHandler,
  CardState,
  CardSummary,
} from "../model/types/card.types";
import { CardTile } from "./card-tile";

type CardLaneRowProps = {
  lane: CardLane;
  drag: CardDrag;
  stateOptions: SelectOption[];
  assigneeOptions: SelectOption[];
  isLocked: boolean;
  onMove: CardMoveHandler;
  onReorder?: CardReorderHandler;
  onSubitemsChanged: () => void;
  renderCardLink: (card: CardSummary) => ReactNode;
};

function zoneIdOf(lane: CardLane, state: CardState) {
  return `${lane.id}:${state.id}`;
}

function nameZone(lane: CardLane, state: CardState) {
  return lane.title ? `${state.name} de ${lane.title}` : state.name;
}

function placeOf(lane: CardLane, state: CardState): CardPlace {
  return { cardStateId: state.id, assignee: lane.assignee };
}

export function CardLaneRow({
  lane,
  drag,
  stateOptions,
  assigneeOptions,
  isLocked,
  onMove,
  onReorder,
  onSubitemsChanged,
  renderCardLink,
}: CardLaneRowProps) {
  function stepOf(card: CardSummary, cards: CardSummary[], step: -1 | 1) {
    const neighbors = stepNeighbors(cards, card.id, step);

    return onReorder && neighbors && !isLocked ? () => onReorder(card, neighbors) : undefined;
  }

  return (
    <section className="flex flex-col gap-2">
      {lane.title && (
        <div className="flex items-baseline gap-2 px-1 text-sm">
          <h3 className="font-medium text-ink-muted">{lane.title}</h3>
          <span className="text-ink-subtle">{describeLaneCount(lane)}</span>
        </div>
      )}
      <div className="flex gap-3">
        {lane.cells.map(({ state, cards }) => (
          <ul
            key={state.id}
            aria-label={nameZone(lane, state)}
            className={cn(
              "flex min-h-24 min-w-64 flex-1 flex-col gap-2 rounded-lg border border-transparent bg-well p-2 transition-colors duration-150 ease-out",
              drag.targetZoneId === zoneIdOf(lane, state) && "border-accent-text bg-accent-soft/60"
            )}
            {...drag.zoneOf(zoneIdOf(lane, state), placeOf(lane, state))}
          >
            {cards.map(card => (
              <CardTile
                key={card.id}
                card={card}
                titleLink={renderCardLink(card)}
                stateOptions={stateOptions}
                assigneeOptions={assigneeOptions}
                isLocked={isLocked}
                isDragged={drag.draggedCardId === card.id}
                onMove={onMove}
                onMoveUp={stepOf(card, cards, -1)}
                onMoveDown={stepOf(card, cards, 1)}
                onSubitemsChanged={onSubitemsChanged}
                {...drag.sourceOf(card)}
                {...drag.slotOf(card, cards, placeOf(lane, state))}
              />
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
