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
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const SignUpContext = createContext<SignUpContextValue | undefined>(
  undefined,
);

type ActionKey =
  | "email"
  | "reset-start"
  | "otp-confirm"
  | "otp-resend"
  | "register"
  | "reset-password";

const toApiError = (e: unknown): ApiError =>
  isApiError(e)
    ? e
    : {
        kind: "invalid-response",
        status: 0,
        message: "Unknown error",
      };

const configurationError = (message: string): ApiError => ({
  kind: "configuration",
  status: 0,
  message,
});

const flowChangedError: ApiError = {
  kind: "cancelled",
  status: 0,
  message: "The request is outdated, please try again",
};

const isSameFlow = (a: RegistrationDraft, b: RegistrationDraft) =>
  a.email === b.email && a.flow === b.flow;

export const SignUpProvider = ({ children }: { children: ReactNode }) => {
  const [step, setStep] = useState<RegistrationStep>("email");
  const [draft, setDraft] = useState<RegistrationDraft>({});
  const [pendingCount, setPendingCount] = useState(0);
  const [error, setError] = useState<ApiError | null>(null);
  const draftRef = useRef<RegistrationDraft>({});
  const inFlightRef = useRef(new Map<ActionKey, Promise<void>>());
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const commit = useCallback(
    (next: RegistrationDraft, nextStep: RegistrationStep) => {
      draftRef.current = next;
      if (!mountedRef.current) return;
      setDraft(next);
      setStep(nextStep);
    },
    [],
  );

  const run = useCallback(
    (key: ActionKey, action: () => Promise<void>): Promise<void> => {
      const inFlight = inFlightRef.current.get(key);
      if (inFlight) return inFlight;

      setPendingCount((count) => count + 1);
      setError(null);
      const promise = (async () => {
        try {
          await action();
        } catch (e) {
          const apiError = toApiError(e);
          if (mountedRef.current) setError(apiError);
          throw apiError;
        } finally {
          inFlightRef.current.delete(key);
          if (mountedRef.current) setPendingCount((count) => count - 1);
        }
      })();
      inFlightRef.current.set(key, promise);
      return promise;
    },
    [],
  );

  const setEmail = useCallback(
    (email: string) =>
      run("email", async () => {
        const { token } = await requestOtp(email);
        commit({ email, verify_token: token, flow: "register" }, "otp");
      }),
    [run, commit],
  );

  const startPasswordReset = useCallback(
    (email: string) =>
      run("reset-start", async () => {
        const { token } = await requestPasswordResetOtp(email);
        commit({ email, verify_token: token, flow: "reset" }, "otp");
      }),
    [run, commit],
  );

  const confirmOtp = useCallback(
    (otp: string) =>
      run("otp-confirm", async () => {
        const current = draftRef.current;
        if (!current.verify_token) {
          throw configurationError("Verify token is missing");
        }
        const verify =
          current.flow === "reset" ? verifyPasswordResetOtp : verifyOtp;
        const res = await verify(otp, current.verify_token);
        if (!isSameFlow(current, draftRef.current)) throw flowChangedError;
        commit(
          { ...draftRef.current, otp, registration_token: res.token },
          "password",
        );
      }),
    [run, commit],
  );

  const resendOtp = useCallback(
    () =>
      run("otp-resend", async () => {
        const current = draftRef.current;
        if (!current.email) return;
        const request =
          current.flow === "reset" ? requestPasswordResetOtp : requestOtp;
        const { token } = await request(current.email);
        if (!isSameFlow(current, draftRef.current)) throw flowChangedError;
        commit({ ...draftRef.current, verify_token: token }, "otp");
      }),
    [run, commit],
  );

  const submitRegistration = useCallback(
    (password: string) =>
      run("register", async () => {
        const token = draftRef.current.registration_token;
        if (!token) throw configurationError("Registration token is missing");
        await signup(password, token);
      }),
    [run],
  );

  const resetPassword = useCallback(
    (password: string) =>
      run("reset-password", async () => {
        const token = draftRef.current.registration_token;
        if (!token) throw configurationError("Reset token is missing");
        await resetPasswordRequest(password, token);
      }),
    [run],
  );

  const isSubmitting = pendingCount > 0;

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
