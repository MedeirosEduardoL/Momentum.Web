import { createLink } from "@tanstack/react-router";
import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";
import { TEXT_LINK_CLASS_NAME } from "@/shared/ui/text-link-styles";

export const TextLink = createLink(({ className, ...props }: ComponentProps<"a">) => (
  <a className={cn(TEXT_LINK_CLASS_NAME, className)} {...props} />
));
