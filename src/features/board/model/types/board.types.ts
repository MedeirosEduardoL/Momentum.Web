import type {
  CardNeighbors,
  CardOrigin,
  CardPlacer,
  CardPriority,
  CardStateColumn,
  CardType,
} from "@/features/card";
import type { EpicSummary, FeatureSummary } from "@/features/feature";
import type { ProjectMember } from "@/features/project";

export type BoardFilter = {
  cardTypes: CardType[];
  priorities: CardPriority[];
  assigneeIds: string[];
  featureIds: string[];
  epicIds: string[];
  cardOrigins: CardOrigin[];
};

export type BoardDefinition = {
  name: string;
  filter: BoardFilter;
};

export type BoardVisibility = "team" | "members";

export type Board = BoardDefinition & {
  id: string;
  projectId: string;
  visibility: BoardVisibility;
};

export type BoardMember = {
  userId: string;
  name: string;
  addedAt: string;
};

export type BoardMemberChange = {
  boardId: string;
  userId: string;
};

export type NewBoard = BoardDefinition & {
  projectId: string;
};

export type BoardUpdate = BoardDefinition & {
  boardId: string;
};

export type BoardLevel = "cards" | "features" | "epics";

export type BoardGroupLevel = Exclude<BoardLevel, "cards">;

export type BoardView = {
  boardId?: string;
  level: BoardLevel;
  isList: boolean;
  assigneeId?: string;
  isUnassigned?: boolean;
  isGroupedByAssignee: boolean;
};

export type BoardGroupsView = {
  board: Board;
  level: BoardGroupLevel;
  isList: boolean;
};

export type BoardAssigneeView = Pick<BoardView, "assigneeId" | "isUnassigned">;

export type BoardColumnsQuery = BoardAssigneeView & {
  boardId: string;
};

export type BoardColumns = {
  columns: CardStateColumn[];
  savedFilter: BoardFilter;
  reload: () => Promise<CardStateColumn[] | undefined>;
  placeCard: CardPlacer;
};

export type BoardCardPlacement = CardNeighbors & {
  boardId: string;
  cardId: string;
};

export type BoardFilterOptions = {
  team: ProjectMember[];
  features: FeatureSummary[];
  epics: EpicSummary[];
};
