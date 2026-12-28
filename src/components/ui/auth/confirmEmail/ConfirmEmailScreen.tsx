import { FieldError, FormScrollView } from "@/components/shared/ui/FormField";
import { useFormValidation } from "@/hooks/useFormValidation";
import { Button } from "@/components/shared/ui/Button/Button";
import { InputField } from "@/components/shared/ui/Input/InputField";
import { TextField } from "@/components/shared/ui/Text/TextField";
import {
  applyOtpInput,
  createEmptyOtpCode,
  getNextOtpIndex,
  getPreviousOtpIndex,
  stripPreviousOtpChar,
} from "@/components/ui/auth/confirmEmail/otpCode";
import { styles } from "@/components/ui/auth/confirmEmail/styles/ConfirmEmailScreen.styles";
import type { ConfirmEmailScreenProps } from "@/components/ui/auth/confirmEmail/types";
import { OTP_LENGTH as CODE_LENGTH, otpSchema } from "@/validators/otp.schema";
import { useSignUp } from "@/hooks/useSignUp";
import { Redirect, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  NativeSyntheticEvent,
  Platform,
  TextInput,
  TextInputKeyPressEventData,
  View,
} from "react-native";

export const ConfirmEmailScreen = ({
  nextRoute = "/(tabs)",
  variant = "register",
}: ConfirmEmailScreenProps) => {
  const isReset = variant === "reset";
  const router = useRouter();
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const [code, setCode] = useState(() => createEmptyOtpCode(CODE_LENGTH));
  const codeRef = useRef(code);
  const form = useFormValidation(otpSchema, { code: code.join("") });
  const field = form.field("code");
  const { confirmOtp, resendOtp, isSubmitting, error, clearError, step } =
    useSignUp();
  const blur = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const focusTimer = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 100);

    return () => {
      clearTimeout(focusTimer);
      clearTimeout(blur.current);
    };
  }, []);

  const focusInput = (index: number) => {
    inputRefs.current[index]?.focus();
  };

  const updateCode = (nextCode: string[]) => {
    clearError();
    codeRef.current = nextCode;
    setCode(nextCode);
  };

  const handleCodeChange = (index: number, value: string) => {
    const input =
      value.length === CODE_LENGTH
        ? value
        : stripPreviousOtpChar(codeRef.current[index], value);
    if (input.length >= CODE_LENGTH) {
      updateCode(applyOtpInput(createEmptyOtpCode(CODE_LENGTH), 0, input));
      focusInput(CODE_LENGTH - 1);
      return;
    }
    const nextCode = applyOtpInput(codeRef.current, index, input);

    updateCode(nextCode);

    const nextIndex = getNextOtpIndex(index, input, CODE_LENGTH);

    if (nextIndex !== index) {
      focusInput(nextIndex);
    }
  };

  const handleKeyPress = (
    index: number,
    event: NativeSyntheticEvent<TextInputKeyPressEventData>,
  ) => {
    if (event.nativeEvent.key !== "Backspace") {
      return;
    }

    if (codeRef.current[index] !== "") {
      updateCode(applyOtpInput(codeRef.current, index, ""));
      return;
    }

    const previousIndex = getPreviousOtpIndex(index);

    updateCode(applyOtpInput(codeRef.current, previousIndex, ""));

    if (previousIndex !== index) {
      focusInput(previousIndex);
    }
  };

  if (step === "email")
    return <Redirect href={isReset ? "/(auth)/signin" : "/(auth)/signup"} />;

  const handleResend = async () => {
    try {
      await resendOtp();
      updateCode(createEmptyOtpCode(CODE_LENGTH));
      form.reset();
      focusInput(0);
    } catch {}
  };

  const handleBack = () => {
    router.back();
  };

  const handleNext = async () => {
    const data = form.validate();
    if (!data || isSubmitting) return;

    try {
      await confirmOtp(data.code);
      if (isReset) {
        router.push(nextRoute);
      } else {
        router.replace(nextRoute);
      }
    } catch {}
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <FormScrollView
        automaticallyAdjustKeyboardInsets={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <TextField style={styles.title} variant="title">
            {isReset ? "Enter code" : "Confirm email"}
          </TextField>

          <TextField style={styles.subtitle} variant="subtitle">
            {isReset
              ? "Enter the code that was sent on your email"
              : "enter the code thats was sent on your email"}
          </TextField>
        </View>

        <View style={styles.codeRow}>
          {code.map((character, index) => (
            <InputField
              key={index}
              ref={(element) => {
                inputRefs.current[index] = element;
              }}
              editable={!isSubmitting}
              style={[
                styles.codeInput,
                field.error && { borderColor: "#ef4444" },
              ]}
              onBlur={() => {
                blur.current = setTimeout(field.onBlur, 100);
              }}
              onFocus={() => clearTimeout(blur.current)}
              value={character}
              onChangeText={(value) => handleCodeChange(index, value)}
              onKeyPress={(event) => handleKeyPress(index, event)}
              maxLength={CODE_LENGTH + 1}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="default"
              selectTextOnFocus={false}
              textContentType="oneTimeCode"
              autoComplete="one-time-code"
              testID={`confirm-email-code-input-${index}`}
            />
          ))}
        </View>

        <FieldError dark field={field} />
        {error && (
          <TextField style={styles.errorText} variant="error">
            {error.message}
          </TextField>
        )}

        <Button
          style={styles.centerBackButton}
          onPress={handleResend}
          disabled={isSubmitting}
          variant="text"
          size="small"
          activeOpacity={0.7}
        >
          <TextField style={styles.centerBackText} variant="link">
            Send again
          </TextField>
        </Button>

        <View style={styles.bottomRow}>
          <Button
            text="Back"
            onPress={handleBack}
            disabled={isSubmitting}
            size="small"
            variant="text"
            activeOpacity={0.7}
          />

          <Button
            text="Next"
            onPress={handleNext}
            loading={isSubmitting}
            size="small"
            variant="secondary"
            activeOpacity={0.8}
          />
        </View>
      </FormScrollView>
    </KeyboardAvoidingView>
  );
};
