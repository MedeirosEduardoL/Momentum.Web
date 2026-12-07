import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiError } from "@/test/api-errors";
import { createQueryWrapper } from "@/test/query-wrapper";
import { supportTicketKeys } from "../../api/support-ticket-api-keys";
import { connectSupportTicketSource } from "../../api/support-ticket.service";
import { useSupportTicketSignIn } from "./use-support-ticket-sign-in";

vi.mock("../../api/support-ticket.service");

const connection = {
  name: "Ana Souza",
  email: "ana@exemplo.test",
  expiresAt: "2026-12-07T21:00:00Z",
};

function renderSignIn() {
  const { queryClient, wrapper } = createQueryWrapper();
  const { result } = renderHook(() => useSupportTicketSignIn(), { wrapper });

  return { result, queryClient };
}

async function signIn(result: ReturnType<typeof renderSignIn>["result"]) {
  await act(async () => {
    result.current.form.setValue("login", " ana.souza ");
    result.current.form.setValue("password", "segredo-sintetico");
    await result.current.onSubmit();
  });
}

beforeEach(() => {
  vi.mocked(connectSupportTicketSource).mockReset().mockResolvedValue(connection);
});

describe("useSupportTicketSignIn", () => {
  it("entra com o login sem espaços, guarda a conexão e limpa o formulário", async () => {
    const { result, queryClient } = renderSignIn();

    await signIn(result);

    expect(vi.mocked(connectSupportTicketSource).mock.calls[0][0]).toEqual({
      login: "ana.souza",
      password: "segredo-sintetico",
    });
    expect(queryClient.getQueryData(supportTicketKeys.connection())).toEqual(connection);
    expect(result.current.form.getValues()).toEqual({ login: "", password: "" });
  });

  it("não deixa a senha no cache de mutations depois da chamada", async () => {
    const { result, queryClient } = renderSignIn();

    await signIn(result);

    await waitFor(() => expect(queryClient.getMutationCache().getAll()).toEqual([]));
  });

  it("apaga a senha, mantém o login e mostra a recusa com o tempo de espera", async () => {
    vi.mocked(connectSupportTicketSource).mockRejectedValue(
      apiError(429, "SupportTicketSourceRateLimited", "O Megabrain está no limite de uso.", {
        metadata: { retryAfterSeconds: 90 },
      })
    );
    const { result, queryClient } = renderSignIn();

    await signIn(result);

    expect(result.current.form.getValues()).toEqual({ login: " ana.souza ", password: "" });
    expect(result.current.refusal).toBe(
      "O Megabrain está no limite de uso. Disponível de novo em 2 minutos."
    );
    await waitFor(() => expect(queryClient.getMutationCache().getAll()).toEqual([]));
  });

  it.each([
    ["login", "SupportTicketLoginTooLong", "O login pode ter no máximo 255 caracteres."],
    ["password", "SupportTicketPasswordRequired", "Informe a senha."],
  ] as const)(
    "mostra no campo %s a recusa do Core que aponta para ele",
    async (field, code, message) => {
      vi.mocked(connectSupportTicketSource).mockRejectedValue(
        apiError(400, code, message, { property: field })
      );
      const { result } = renderSignIn();

      await signIn(result);

      expect(result.current.form.getFieldState(field).error?.message).toBe(message);
      expect(result.current.refusal).toBeUndefined();
    }
  );

  it("não chama o Core quando falta a senha", async () => {
    const { result } = renderSignIn();

    await act(async () => {
      result.current.form.setValue("login", "ana.souza");
      await result.current.onSubmit();
    });

    expect(connectSupportTicketSource).not.toHaveBeenCalled();
    expect(result.current.form.getFieldState("password").error?.message).toBe("Informe a senha.");
  });
});
