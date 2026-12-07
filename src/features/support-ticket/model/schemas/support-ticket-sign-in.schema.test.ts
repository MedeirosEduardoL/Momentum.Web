import { describe, expect, it } from "vitest";
import { supportTicketSignInSchema } from "./support-ticket-sign-in.schema";

describe("supportTicketSignInSchema", () => {
  it("apara o login e mantém a senha como foi digitada", () => {
    const values = supportTicketSignInSchema.parse({ login: " ana.souza ", password: " segredo " });

    expect(values).toEqual({ login: "ana.souza", password: " segredo " });
  });

  it("exige o login e a senha", () => {
    const result = supportTicketSignInSchema.safeParse({ login: "   ", password: "" });

    expect(result.error?.issues.map(issue => issue.message)).toEqual([
      "Informe o login do Movidesk.",
      "Informe a senha.",
    ]);
  });

  it("recusa a senha só de espaços, sem aparar a senha que tem texto", () => {
    const blank = supportTicketSignInSchema.safeParse({ login: "ana.souza", password: "   " });

    expect(blank.error?.issues.map(issue => issue.message)).toEqual(["Informe a senha."]);
    expect(
      supportTicketSignInSchema.parse({ login: "ana.souza", password: "  segredo  " }).password
    ).toBe("  segredo  ");
  });

  it("recusa login e senha acima do que o Core aceita", () => {
    const result = supportTicketSignInSchema.safeParse({
      login: "a".repeat(256),
      password: "b".repeat(257),
    });

    expect(result.error?.issues.map(issue => issue.message)).toEqual([
      "O login pode ter no máximo 255 caracteres.",
      "A senha pode ter no máximo 256 caracteres.",
    ]);
  });
});
