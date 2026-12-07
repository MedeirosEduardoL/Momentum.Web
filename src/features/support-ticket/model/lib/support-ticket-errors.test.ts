import { describe, expect, it } from "vitest";
import { apiError, networkFailure } from "@/test/api-errors";
import { isConnectionLost, isIntegrationMissing } from "./support-ticket-errors";

describe("isConnectionLost", () => {
  it.each([
    ["a sessão do Megabrain terminou", "SupportTicketSessionExpired", 412],
    ["a pessoa não está conectada", "SupportTicketConnectionRequired", 412],
  ])("reconhece quando %s", (_case, code, status) => {
    expect(isConnectionLost(apiError(status, code, "Entre de novo."))).toBe(true);
  });

  it.each([
    ["a fonte fora do ar", apiError(424, "SupportTicketSourceUnavailable", "Tente de novo.")],
    ["a falha de rede", networkFailure],
    ["um erro que não veio da API", new Error("falha")],
  ])("não confunde com %s", (_case, error) => {
    expect(isConnectionLost(error)).toBe(false);
  });
});

describe("isIntegrationMissing", () => {
  it("reconhece o addon desabilitado no projeto", () => {
    expect(
      isIntegrationMissing(
        apiError(404, "SupportTicketIntegrationNotFound", "O addon não está habilitado.")
      )
    ).toBe(true);
  });

  it("não confunde com a conexão perdida", () => {
    expect(
      isIntegrationMissing(apiError(412, "SupportTicketSessionExpired", "Entre de novo."))
    ).toBe(false);
  });
});
