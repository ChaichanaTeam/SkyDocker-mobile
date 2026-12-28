import { useCallback, useState } from "react";
import type { z } from "zod";

export function useFormValidation<T>(
  schema: z.ZodType<T>,
  values: unknown,
) {
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [attempt, setAttempt] = useState(0);
  const [firstError, setFirstError] = useState<PropertyKey>();
  const result = schema.safeParse(values);
  const issues = result.error?.issues ?? [];
  const reset = useCallback(() => {
    setTouched({});
    setAttempt(0);
    setFirstError(undefined);
  }, []);

  function field(key: string) {
    const error =
      attempt || touched[key]
        ? issues.find((issue) => issue.path[0] === key)?.message
        : undefined;
    return {
      onBlur: () => setTouched((current) => ({ ...current, [key]: true })),
      error,
      scrollAttempt: firstError === key ? attempt : 0,
    };
  }

  function validate() {
    setFirstError(issues[0]?.path[0]);
    setAttempt((n) => n + 1);
    return result.data;
  }

  return { field, validate, reset };
}

export type ValidationField = ReturnType<
  ReturnType<typeof useFormValidation>["field"]
>;
