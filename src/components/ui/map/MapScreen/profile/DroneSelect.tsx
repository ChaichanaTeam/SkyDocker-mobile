import { FieldError, invalidBorder } from "@/components/shared/ui/FormField";
import type { ValidationField } from "@/hooks/useFormValidation";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { TextField } from "@/components/shared/ui/Text/TextField";
import { droneStyles as styles } from "@components/ui/map/MapScreen/styles/DroneSheet.styles";

type Props<T> = {
  field: ValidationField;
  value: T | null;
  options: { value: T; title: string }[];
  placeholder: string;
  disabled?: boolean;
  onChange: (value: T) => void;
};

export const DroneSelect = <T extends string | number>({
  field,
  value,
  options,
  placeholder,
  disabled,
  onChange,
}: Props<T>) => {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  return (
    <View>
      <Pressable
        disabled={disabled}
        onPress={() => {
          if (open) field.onBlur();
          setOpen(!open);
        }}
        style={[styles.select, field.error && invalidBorder]}
      >
        <TextField style={[styles.selectText, !selected && styles.placeholder]}>
          {selected?.title ?? placeholder}
        </TextField>
        <Ionicons
          color="#111111"
          name={open ? "chevron-up" : "chevron-down"}
          size={18}
        />
      </Pressable>
      <FieldError field={field} />

      {open && !disabled && (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled
          style={styles.options}
        >
          {options.map((option) => (
            <Pressable
              key={option.value}
              onPress={() => {
                onChange(option.value);
                field.onBlur();
                setOpen(false);
              }}
              style={styles.option}
            >
              <TextField style={styles.selectText}>{option.title}</TextField>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
};
