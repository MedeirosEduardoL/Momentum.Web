import { useForm, type UseFormReturn } from "react-hook-form";
import { applyApiErrors, hasFieldErrors } from "@/shared/api/apply-api-errors";
import { describeApiFailure } from "@/shared/api/describe-api-failure";
import { zodResolver } from "@/shared/lib/zod-resolver";
import { useConnectSupportTicketSourceMutation } from "../../api/support-ticket.mutations";
import {
  supportTicketSignInSchema,
  type SupportTicketSignInValues,
} from "../schemas/support-ticket-sign-in.schema";

const signInResolver = zodResolver(supportTicketSignInSchema);

function showRefusal(form: UseFormReturn<SupportTicketSignInValues>, error: unknown) {
  if (hasFieldErrors(error)) {
    applyApiErrors(form, error);
    return;
  }

  form.setError("root", { type: "server", message: describeApiFailure(error) });
}

export function useSupportTicketSignIn() {
  const connect = useConnectSupportTicketSourceMutation();
  const form = useForm<SupportTicketSignInValues>({
    resolver: signInResolver,
    defaultValues: { login: "", password: "" },
  });

  const onSubmit = form.handleSubmit(async credentials => {
    try {
      await connect.mutateAsync(credentials);
      form.reset();
    } catch (error) {
      form.setValue("password", "");
      showRefusal(form, error);
    } finally {
      connect.reset();
    }
  });

  return {
    form,
    onSubmit,
    isSaving: form.formState.isSubmitting,
    refusal: form.formState.errors.root?.message,
  };
}
