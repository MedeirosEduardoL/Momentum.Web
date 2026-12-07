import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ExternalTextLink } from "./external-text-link";

describe("ExternalTextLink", () => {
  it("abre o endereço https em outra aba, sem dar acesso à página de origem", () => {
    render(<ExternalTextLink href="https://suporte.exemplo.test/456789">456789</ExternalTextLink>);

    const link = screen.getByRole("link", { name: "456789 (abre em outra aba)" });
    expect(link).toHaveAttribute("href", "https://suporte.exemplo.test/456789");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it.each([
    ["sem endereço", null],
    ["com endereço fora do https", "javascript:alert(1)"],
  ])("mostra só o texto %s", (_case, href) => {
    render(<ExternalTextLink href={href}>456789</ExternalTextLink>);

    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("456789")).toBeVisible();
  });
});
