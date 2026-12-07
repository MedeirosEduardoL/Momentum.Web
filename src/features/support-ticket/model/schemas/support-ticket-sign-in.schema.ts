import { z } from "zod";

export const SUPPORT_TICKET_SIGN_IN_LIMITS = {
  login: 255,
  password: 256,
} as const;

function hasText(value: string) {
  return value.trim().length > 0;
}

export const supportTicketSignInSchema = z.object({
  login: z
    .string()
    .trim()
    .min(1, "Informe o login do Movidesk.")
    .max(SUPPORT_TICKET_SIGN_IN_LIMITS.login, "O login pode ter no máximo 255 caracteres."),
  password: z
    .string()
    .refine(hasText, "Informe a senha.")
    .max(SUPPORT_TICKET_SIGN_IN_LIMITS.password, "A senha pode ter no máximo 256 caracteres."),
});

export type SupportTicketSignInValues = z.infer<typeof supportTicketSignInSchema>;
