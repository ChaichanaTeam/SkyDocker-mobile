import { requestOtp, signup, verifyOtp } from "@app/api/services/auth.service";
import type { SignUpContextValue } from "@app/api/context/types/SignUpContext.types";
import { isApiError } from "@app/api/types/apiError";
import type { ApiError } from "@app/api/types/apiError";
import type { RegistrationDraft, RegistrationStep } from "@app/api/types/auth";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";

const SignUpContext = createContext<SignUpContextValue | undefined>(undefined);

const toApiError = (e: unknown): ApiError =>
  isApiError(e)
    ? e
    : {
        kind: "invalid-response",
        status: 0,
        message: e instanceof Error ? e.message : "Unknown error",
      };

export const SignUpProvider = ({ children }: { children: ReactNode }) => {
  const [step, setStep] = useState<RegistrationStep>("email");
  const [draft, setDraft] = useState<RegistrationDraft>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const busy = useRef(false);
  const [error, setError] = useState<ApiError | null>(null);

  const clearError = useCallback(() => setError(null), []);
  const reset = useCallback(() => {
    setStep("email");
    setDraft({});
    clearError();
  }, [clearError]);

  const run = useCallback(
    async (action: () => Promise<void>) => {
      if (busy.current) throw new Error("Please wait.");
      busy.current = true;
      setIsSubmitting(true);
      clearError();
      try {
        await action();
      } catch (e) {
        const error = toApiError(e);
        setError(error);
        throw error;
      } finally {
        busy.current = false;
        setIsSubmitting(false);
      }
    },
    [clearError],
  );

  const setEmail = useCallback(
    (email: string) =>
      run(async () => {
        const { token } = await requestOtp(email);
        setDraft({ email, verify_token: token });
        setStep("otp");
      }),
    [run],
  );

  const resendOtp = useCallback(async () => {
    if (!draft.email || step !== "otp") throw new Error("Request a new code.");
    await setEmail(draft.email);
  }, [draft.email, step, setEmail]);

  const confirmOtp = useCallback(
    (otp: string) =>
      run(async () => {
        if (!draft.verify_token || step !== "otp")
          throw new Error("Request a new code.");
        const { token } = await verifyOtp(otp, draft.verify_token);
        setDraft({ email: draft.email, registration_token: token });
        setStep("password");
      }),
    [draft, step, run],
  );

  const submitRegistration = useCallback(
    (password: string) =>
      run(async () => {
        if (!draft.registration_token || step !== "password")
          throw new Error("Confirm your email first.");
        await signup(password, draft.registration_token);
      }),
    [draft, step, run],
  );

  const value = useMemo<SignUpContextValue>(
    () => ({
      step,
      draft,
      isSubmitting,
      error,
      setEmail,
      submitRegistration,
      confirmOtp,
      resendOtp,
      clearError,
      reset,
    }),
    [
      step,
      draft,
      isSubmitting,
      error,
      setEmail,
      submitRegistration,
      confirmOtp,
      resendOtp,
      clearError,
      reset,
    ],
  );

  return (
    <SignUpContext.Provider value={value}>{children}</SignUpContext.Provider>
  );
};

export const useSignUp = (): SignUpContextValue => {
  const ctx = useContext(SignUpContext);
  if (!ctx) {
    throw new Error("useSignUp must be used within <SignUpProvider>");
  }
  return ctx;
};
