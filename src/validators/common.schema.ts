import { z } from "zod";

export const requiredText = (label: string) =>
  z
    .string()
    .trim()
    .min(1, label + " is required.")
    .max(255, "Use at most 255 characters.");

export function wholeNumber(
  label: string,
  min = 1,
  max = Number.MAX_SAFE_INTEGER,
  unit = "",
) {
  const message =
    max === Number.MAX_SAFE_INTEGER
      ? label + " must be a positive whole number."
      : label +
        " must be a whole number between " +
        min +
        " and " +
        max +
        unit +
        ".";
  return z
    .string()
    .trim()
    .regex(/^\d+$/, message)
    .transform(Number)
    .pipe(z.int(message).min(min, message).max(max, message));
}
