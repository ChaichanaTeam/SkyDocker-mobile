import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { TextField } from "@/components/shared/ui/Text/TextField";
import { droneStyles as styles } from "@components/ui/map/MapScreen/styles/DroneSheet.styles";

type Props<T> = {
  value: T | null;
  options: { value: T; title: string }[];
  placeholder: string;
  disabled?: boolean;
  onChange: (value: T) => void;
};

export const DroneSelect = <T extends string | number>({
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
        onPress={() => setOpen((o) => !o)}
        style={styles.select}
      >
        <TextField
          style={[styles.selectText, !selected && styles.placeholder]}
        >
          {selected?.title ?? placeholder}
        </TextField>
        <Ionicons
          color="#111111"
          name={open ? "chevron-up" : "chevron-down"}
          size={18}
        />
      </Pressable>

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
