import { z } from "zod";

export const OTP_LENGTH = 6;
export const otpSchema = z.object({
  code: z
    .string()
    .length(OTP_LENGTH, "Enter all six characters.")
    .regex(/^[A-Za-z0-9]+$/, "Use only letters A-Z and digits.")
    .toUpperCase(),
});
