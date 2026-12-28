import { z } from "zod";

export const PASSWORD_REQUIREMENTS = [
  { label: "At least 8 characters", schema: z.string().min(8) },
  { label: "At least 1 symbol", schema: z.string().regex(/[\p{P}\p{S}]/u) },
  { label: "At least 1 number", schema: z.string().regex(/[0-9]/) },
  {
    label: "At least 1 uppercase letter (A-Z)",
    schema: z.string().regex(/[A-Z]/),
  },
];

export const passwordSchema = z
  .object({
    password: z
      .string()
      .min(1, "Password is required.")
      .refine(
        (value) =>
          PASSWORD_REQUIREMENTS.every(
            ({ schema }) => schema.safeParse(value).success,
          ),
        "Meet all password requirements.",
      ),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });
