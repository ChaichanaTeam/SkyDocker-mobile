import { z } from "zod";
import { emailSchema, signInEmailSchema } from "./email.schema";

export const signUpSchema = z.object({ email: emailSchema });
export const signInSchema = z.object({
  email: signInEmailSchema,
  password: z
    .string()
    .refine((value) => value.trim().length > 0, "Password is required."),
});
