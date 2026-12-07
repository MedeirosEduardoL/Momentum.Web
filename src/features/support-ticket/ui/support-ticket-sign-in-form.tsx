import { Button } from "@/shared/ui/button";
import { Notice } from "@/shared/ui/notice";
import { Section } from "@/shared/ui/section";
import { TextField } from "@/shared/ui/text-field";
import { useSupportTicketSignIn } from "../model/hooks/use-support-ticket-sign-in";
import { SUPPORT_TICKET_SIGN_IN_LIMITS } from "../model/schemas/support-ticket-sign-in.schema";

const SIGN_IN_NOTE =
  "Use o login e a senha do Movidesk, os mesmos do Megabrain. A senha vai ao Megabrain e não fica guardada no Momentum. O Megabrain mantém uma sessão por pessoa: entrar por aqui encerra a sua sessão aberta nele.";

export function SupportTicketSignInForm() {
  const { form, onSubmit, isSaving, refusal } = useSupportTicketSignIn();
  const { errors } = form.formState;

  return (
    <div className="panel w-full max-w-md p-5">
      <Section title="Entrar no Megabrain" description={SIGN_IN_NOTE}>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <TextField
            label="Login do Movidesk"
            autoComplete="off"
            maxLength={SUPPORT_TICKET_SIGN_IN_LIMITS.login}
            error={errors.login?.message}
            {...form.register("login")}
          />
          <TextField
            label="Senha"
            type="password"
            autoComplete="new-password"
            maxLength={SUPPORT_TICKET_SIGN_IN_LIMITS.password}
            error={errors.password?.message}
            {...form.register("password")}
          />
          {refusal && <Notice tone="danger">{refusal}</Notice>}
          <div>
            <Button type="submit" isLoading={isSaving}>
              Entrar no Megabrain
            </Button>
          </div>
        </form>
      </Section>
    </div>
  );
}
