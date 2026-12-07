import type { ReactNode } from "react";
import { isHttpsUrl } from "@/shared/lib/https-url";
import { TEXT_LINK_CLASS_NAME } from "@/shared/ui/text-link-styles";

type ExternalTextLinkProps = {
  href: string | null;
  children: ReactNode;
};

export function ExternalTextLink({ href, children }: ExternalTextLinkProps) {
  if (!href || !isHttpsUrl(href)) {
    return <span>{children}</span>;
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={TEXT_LINK_CLASS_NAME}>
      {children} <span className="sr-only">(abre em outra aba)</span>
    </a>
  );
}
