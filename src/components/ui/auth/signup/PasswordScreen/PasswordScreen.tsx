import { FieldError, FormScrollView } from "@/components/shared/ui/FormField";
import { useFormValidation } from "@/hooks/useFormValidation";
import { authStyles as styles } from "@/components/shared/styles/authStyles";
import { Button } from "@/components/shared/ui/Button/Button";
import { InputField } from "@/components/shared/ui/Input/InputField";
import { TextField } from "@/components/shared/ui/Text/TextField";
import { PasswordRequirementList } from "@/components/ui/auth/signup/PasswordScreen/features/PasswordRequirementsList";
import type { PasswordScreenProps } from "@/components/ui/auth/signup/PasswordScreen/types";
import { colors } from "@/theme";
import { passwordSchema } from "@/validators/password.schema";
import { useSignUp } from "@/hooks/useSignUp";
import { icons } from "@assets/icons";
import { Redirect, router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

export const PasswordScreen = ({
  variant = "default",
}: PasswordScreenProps) => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const isForgotPassword = variant === "forgot-password";
  const {
    step,
    clearError,
    submitRegistration,
    resetPassword,
    isSubmitting: isRegistrationSubmitting,
    error: registrationError,
  } = useSignUp();

  const content = isForgotPassword
    ? {
        title: "Create new password",
        subtitle: "Prove us that only you have permission to use drones. Again",
        passwordLabel: "New password",
        passwordPlaceholder: "Example: fav fruit",
        confirmPasswordLabel: "Confirm Password",
        confirmPasswordPlaceholder: "Repeat",
      }
    : {
        title: "Enter Password",
        subtitle: "Prove us that only you have permission to use drones.",
        passwordLabel: "Password",
        passwordPlaceholder: "Password",
        confirmPasswordLabel: "Confirm Password",
        confirmPasswordPlaceholder: "Confirm password",
      };

  const form = useFormValidation(passwordSchema, {
    password,
    confirmPassword,
  });
  const first = form.field("password");
  const confirm = form.field("confirmPassword");
  if (step !== "password")
    return (
      <Redirect href={isForgotPassword ? "/(auth)/signin" : "/(auth)/signup"} />
    );

  const handleBack = () => router.back();
  const handleNext = async () => {
    const data = form.validate();
    if (!data || isRegistrationSubmitting) return;
    try {
      await (isForgotPassword ? resetPassword : submitRegistration)(
        data.password,
      );
      router.replace("/(auth)/signin");
    } catch {}
  };

  const EyeIcon = icons.Eye;
  const EyeOffIcon = icons.EyeOff;

  return (
    <FormScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      <TextField style={styles.title} variant="title">
        {content.title}
      </TextField>
      <TextField style={styles.subtitle} variant="subtitle">
        {content.subtitle}
      </TextField>

      <View style={styles.inputWrapper}>
        <View
          style={[styles.container, first.error && styles.containerInvalid]}
        >
          <TextField style={styles.label} variant="label">
            {content.passwordLabel}
          </TextField>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 16,
            }}
          >
            <InputField
              style={[
                styles.passwordInput,
                { flex: 1, paddingLeft: 0, paddingRight: 0 },
              ]}
              value={password}
              editable={!isRegistrationSubmitting}
              onBlur={first.onBlur}
              onChangeText={(value) => {
                clearError();
                setPassword(value);
              }}
              placeholder={content.passwordPlaceholder}
              placeholderTextColor={colors.backgroundWhite80}
              secureTextEntry={!showPassword}
            />
            <Button
              variant="text"
              activeOpacity={0.7}
              onPress={() => setShowPassword((prev) => !prev)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              {showPassword ? (
                <EyeIcon
                  width={20}
                  height={20}
                  color={colors.backgroundWhite80}
                />
              ) : (
                <EyeOffIcon
                  width={20}
                  height={20}
                  color={colors.backgroundWhite80}
                />
              )}
            </Button>
          </View>
        </View>
        <FieldError dark field={first} />
      </View>

      <View style={[styles.inputWrapper, { marginTop: 20 }]}>
        <View
          style={[styles.container, confirm.error && styles.containerInvalid]}
        >
          <TextField style={styles.label} variant="label">
            {content.confirmPasswordLabel}
          </TextField>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 16,
            }}
          >
            <InputField
              style={[
                styles.passwordInput,
                { flex: 1, paddingLeft: 0, paddingRight: 0 },
              ]}
              value={confirmPassword}
              editable={!isRegistrationSubmitting}
              onBlur={confirm.onBlur}
              onChangeText={(value) => {
                clearError();
                setConfirmPassword(value);
              }}
              placeholder={content.confirmPasswordPlaceholder}
              placeholderTextColor={colors.backgroundWhite80}
              secureTextEntry={!showConfirmPassword}
            />
            <Button
              variant="text"
              activeOpacity={0.7}
              onPress={() => setShowConfirmPassword((prev) => !prev)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              {showConfirmPassword ? (
                <EyeIcon
                  width={20}
                  height={20}
                  color={colors.backgroundWhite80}
                />
              ) : (
                <EyeOffIcon
                  width={20}
                  height={20}
                  color={colors.backgroundWhite80}
                />
              )}
            </Button>
          </View>
        </View>
        <FieldError dark field={confirm} />
      </View>

      {registrationError && (
        <TextField style={styles.errorText}>
          {registrationError.message}
        </TextField>
      )}
      <PasswordRequirementList password={password} />

      <View style={styles.bottomRow}>
        <Button
          text="Back"
          disabled={isRegistrationSubmitting}
          onPress={handleBack}
          size="small"
          variant="text"
          activeOpacity={0.7}
        />

        <Button
          text={"Next"}
          loading={isRegistrationSubmitting}
          activeOpacity={0.8}
          onPress={handleNext}
          size="small"
          variant="secondary"
        />
      </View>
    </FormScrollView>
  );
};
