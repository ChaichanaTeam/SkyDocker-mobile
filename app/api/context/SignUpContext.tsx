import {
  requestOtp,
  requestPasswordResetOtp,
  resetPassword as resetPasswordRequest,
  signup,
  verifyOtp,
  verifyPasswordResetOtp,
} from "@app/api/services/auth.service";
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
        message: "Unknown error",
      };

export const SignUpProvider = ({ children }: { children: ReactNode }) => {
  const [step, setStep] = useState<RegistrationStep>("email");
  const [draft, setDraft] = useState<RegistrationDraft>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isRegistrationSubmittingRef = useRef(false);
  const [error, setError] = useState<ApiError | null>(null);

  const setEmail = useCallback(async (email: string) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const { token } = await requestOtp(email);
      setDraft({ email, verify_token: token, flow: "register" });
      setStep("otp");
    } catch (e) {
      const apiError = toApiError(e);
      setError(apiError);
      throw apiError;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const startPasswordReset = useCallback(async (email: string) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const { token } = await requestPasswordResetOtp(email);
      setDraft({ email, verify_token: token, flow: "reset" });
      setStep("otp");
    } catch (e) {
      const apiError = toApiError(e);
      setError(apiError);
      throw apiError;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const confirmOtp = useCallback(
    async (otp: string) => {
      if (!draft.verify_token) {
        const tokenError: ApiError = {
          kind: "configuration",
          status: 0,
          message: "Verify token is missing",
        };
        setError(tokenError);
        throw tokenError;
      }
      setIsSubmitting(true);
      setError(null);
      try {
        const verify =
          draft.flow === "reset" ? verifyPasswordResetOtp : verifyOtp;
        const res = await verify(otp, draft.verify_token);
        setDraft((prev) => ({
          ...prev,
          otp,
          registration_token: res.token,
        }));
        setStep("password");
      } catch (e) {
        const apiError = toApiError(e);
        setError(apiError);
        throw apiError;
      } finally {
        setIsSubmitting(false);
      }
    },
    [draft.verify_token, draft.flow],
  );

  const resendOtp = useCallback(async () => {
    if (!draft.email) return;

    setIsSubmitting(true);
    setError(null);
    try {
      const request =
        draft.flow === "reset" ? requestPasswordResetOtp : requestOtp;
      const { token } = await request(draft.email);
      setDraft((prev) => ({ ...prev, verify_token: token }));
    } catch (e) {
      const apiError = toApiError(e);
      setError(apiError);
      throw apiError;
    } finally {
      setIsSubmitting(false);
    }
  }, [draft.email, draft.flow]);

  const submitRegistration = useCallback(
    async (password: string) => {
      if (!draft.registration_token) {
        const tokenError: ApiError = {
          kind: "configuration",
          status: 0,
          message: "Registration token is missing",
        };
        setError(tokenError);
        throw tokenError;
      }

      if (isRegistrationSubmittingRef.current) return;

      isRegistrationSubmittingRef.current = true;
      setIsSubmitting(true);
      setError(null);
      try {
        await signup(password, draft.registration_token);
      } catch (e) {
        const apiError = toApiError(e);
        setError(apiError);
        throw apiError;
      } finally {
        isRegistrationSubmittingRef.current = false;
        setIsSubmitting(false);
      }
    },
    [draft.registration_token],
  );

  const resetPassword = useCallback(
    async (password: string) => {
      if (!draft.registration_token) {
        const tokenError: ApiError = {
          kind: "configuration",
          status: 0,
          message: "Reset token is missing",
        };
        setError(tokenError);
        throw tokenError;
      }

      if (isRegistrationSubmittingRef.current) return;

      isRegistrationSubmittingRef.current = true;
      setIsSubmitting(true);
      setError(null);
      try {
        await resetPasswordRequest(password, draft.registration_token);
      } catch (e) {
        const apiError = toApiError(e);
        setError(apiError);
        throw apiError;
      } finally {
        isRegistrationSubmittingRef.current = false;
        setIsSubmitting(false);
      }
    },
    [draft.registration_token],
  );

  const value = useMemo<SignUpContextValue>(
    () => ({
      step,
      draft,
      isSubmitting,
      error,
      setEmail,
      startPasswordReset,
      submitRegistration,
      resetPassword,
      confirmOtp,
      resendOtp,
    }),
    [
      step,
      draft,
      isSubmitting,
      error,
      setEmail,
      startPasswordReset,
      submitRegistration,
      resetPassword,
      confirmOtp,
      resendOtp,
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
