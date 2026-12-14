import { useState } from "react";

import { InputField } from "@/components/shared/ui/Input/InputField";
import { droneStyles as styles } from "@components/ui/map/MapScreen/styles/DroneSheet.styles";

type Props = {
  value: string;
  placeholder?: string;
  onChangeText: (value: string) => void;
};

export const SpecInput = ({ value, placeholder, onChangeText }: Props) => {
  const [focused, setFocused] = useState(false);

  return (
    <InputField
      style={styles.specInput}
      value={value}
      onChangeText={onChangeText}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      placeholder={focused ? "" : placeholder}
      keyboardType="numeric"
    />
  );
};
