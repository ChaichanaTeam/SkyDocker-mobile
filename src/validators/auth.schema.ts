import { z } from "zod";
import { emailSchema } from "./email.schema";

export const signUpSchema = z.object({ email: emailSchema });
export const signInSchema = signUpSchema.extend({
  password: z
    .string()
    .refine((value) => value.trim().length > 0, "Password is required."),
});
