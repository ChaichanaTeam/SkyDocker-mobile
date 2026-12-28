import { signUpSchema } from "@/validators/auth.schema";
import { FieldError, FormScrollView } from "@/components/shared/ui/FormField";
import { useFormValidation } from "@/hooks/useFormValidation";
import { SocialButton } from "@/components/shared/auth/SocialButton";
import { authStyles as styles } from "@/components/shared/styles/authStyles";
import { Button } from "@/components/shared/ui/Button/Button";
import { InputField } from "@/components/shared/ui/Input/InputField";
import { TextField } from "@/components/shared/ui/Text/TextField";
import { colors } from "@/theme";
import { useSignUp } from "@app/api/context/SignUpContext";
import { icons } from "@assets/icons";
import { router, useFocusEffect } from "expo-router";
import { useState, useCallback } from "react";
import { View } from "react-native";
export const SignUpScreen = () => {
  const [email, setEmail] = useState("");
  const {
    setEmail: saveEmail,
    isSubmitting,
    error,
    reset,
    clearError,
  } = useSignUp();
  const form = useFormValidation(signUpSchema, { email });
  const field = form.field("email");
  useFocusEffect(
    useCallback(() => {
      reset();
    }, [reset]),
  );

  const handleSignUp = async () => {
    const data = form.validate();
    if (!data || isSubmitting) return;
    try {
      await saveEmail(data.email);
      router.push("/(auth)/confirm-email");
    } catch {}
  };
  return (
    <FormScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      <TextField style={styles.title} variant="title">
        Sign Up
      </TextField>
      <TextField style={styles.subtitle} variant="subtitle">
        Let get you started
      </TextField>

      <View style={styles.inputWrapper}>
        <View
          style={[styles.container, field.error && styles.containerInvalid]}
        >
          <TextField style={styles.label} variant="label">
            Email
          </TextField>

          <InputField
            style={styles.emailInput}
            value={email}
            editable={!isSubmitting}
            onBlur={field.onBlur}
            onChangeText={(value) => {
              clearError();
              setEmail(value);
            }}
            placeholder="name@example.com"
            placeholderTextColor={colors.backgroundWhite80}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
        <FieldError dark field={field} />
        {error && (
          <TextField style={styles.errorText}>
            {error.message}
          </TextField>
        )}
      </View>

      <TextField style={styles.hint} variant="hint">
        We will send a confirmation code to your email
      </TextField>

      <Button
        variant="primary"
        size="large"
        onPress={handleSignUp}
        loading={isSubmitting}
        text="Sign Up"
      />

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <TextField style={styles.dividerText}>OR</TextField>
        <View style={styles.dividerLine} />
      </View>

      <View style={styles.socialList}>
        <SocialButton
          label="Continue with Google"
          Icon={icons.Google}
          iconWidth={19}
          iconHeight={20}
          color={colors.backgroundWhite}
          onPress={() => {}}
        />
      </View>
    </FormScrollView>
  );
};
