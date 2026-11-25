import { SelectField, type SelectOption } from "@/shared/ui/select-field";
import { NO_ASSIGNEE } from "../model/lib/card-options";
import { CardAssigneeAvatar } from "./card-assignee-avatar";

type CardAssigneeSelectProps = {
  label: string;
  value: string;
  options: SelectOption[];
  disabled: boolean;
  onValueChange: (userId: string) => void;
};

function nameOf(options: SelectOption[], value: string) {
  return value === NO_ASSIGNEE ? undefined : options.find(option => option.value === value)?.label;
}

export function CardAssigneeSelect({
  label,
  value,
  options,
  disabled,
  onValueChange,
}: CardAssigneeSelectProps) {
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <CardAssigneeAvatar name={nameOf(options, value)} />
      <SelectField
        variant="quiet"
        isLabelHidden
        label={label}
        className="min-w-0"
        options={options}
        value={value}
        disabled={disabled}
        onValueChange={onValueChange}
      />
    </div>
  );
}
