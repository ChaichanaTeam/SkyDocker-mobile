import { InputField } from "./Input/InputField";
import type { InputFieldProps } from "./Input/InputField.types";
import { createContext, useContext, useEffect, useRef } from "react";
import { ScrollView, Text, View, type ScrollViewProps } from "react-native";
import type { ValidationField } from "@/hooks/useFormValidation";

const ScrollContext = createContext<{
  view: React.RefObject<ScrollView | null>;
  content: React.RefObject<View | null>;
} | null>(null);

export function FormScrollView(props: ScrollViewProps) {
  const ref = useRef<ScrollView>(null);
  const content = useRef<View>(null);
  return (
    <ScrollContext.Provider value={{ view: ref, content }}>
      <ScrollView
        ref={ref}
        innerViewRef={content as React.RefObject<View>}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        {...props}
      />
    </ScrollContext.Provider>
  );
}

export const invalidBorder = { borderColor: "#dc4242", borderWidth: 1 };

export function FieldError({
  field,
  dark = false,
}: {
  field: ValidationField;
  dark?: boolean;
}) {
  const scroll = useContext(ScrollContext);
  const viewRef = scroll?.view;
  const contentRef = scroll?.content;
  const ref = useRef<View>(null);
  useEffect(() => {
    if (!field.scrollAttempt) return;
    const frame = requestAnimationFrame(() => {
      const view = viewRef?.current;
      const content = contentRef?.current;
      if (content)
        ref.current?.measureLayout(content, (_, y) =>
          view?.scrollTo({ y: Math.max(0, y - 100) }),
        );
    });
    return () => cancelAnimationFrame(frame);
  }, [field.scrollAttempt, viewRef, contentRef]);
  if (!field.error) return null;
  return (
    <View ref={ref} collapsable={false}>
      <Text
        accessibilityLiveRegion="polite"
        style={{
          color: dark ? "#ff9696" : "#b42328",
          fontSize: 13,
          marginTop: 4,
        }}
      >
        {field.error}
      </Text>
    </View>
  );
}

export function ValidatedInput({
  field,
  style,
  onBlur,
  ...props
}: InputFieldProps & { field: ValidationField }) {
  return (
    <View>
      <InputField
        {...props}
        style={[style, field.error && invalidBorder]}
        onBlur={() => {
          field.onBlur();
          onBlur?.();
        }}
      />
      <FieldError field={field} />
    </View>
  );
}
