import { z } from "zod";

const INVALID_EMAIL = "Enter a valid email address.";
const requiredEmail = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Email is required.");

export const emailSchema = requiredEmail.pipe(z.email(INVALID_EMAIL));
export const signInEmailSchema = requiredEmail.regex(
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  INVALID_EMAIL,
);
