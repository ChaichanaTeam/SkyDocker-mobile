import { SignUpContext } from "@app/api/context/SignUpContext";
import type { SignUpContextValue } from "@app/api/context/types/SignUpContext.types";
import { useContext } from "react";

export const useSignUp = (): SignUpContextValue => {
  const ctx = useContext(SignUpContext);
  if (!ctx) {
    throw new Error("useSignUp must be used within <SignUpProvider>");
  }
  return ctx;
};
