import { UserRound } from "lucide-react";
import { Avatar } from "@/shared/ui/avatar";

type CardAssigneeAvatarProps = {
  name?: string;
};

export function CardAssigneeAvatar({ name }: CardAssigneeAvatarProps) {
  if (name) {
    return <Avatar name={name} className="size-6" />;
  }

  return (
    <span
      aria-hidden
      className="inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-dashed border-line-strong text-ink-subtle"
    >
      <UserRound className="size-3.5" />
    </span>
  );
}
