import { useState } from "react";

import { ValidatedInput } from "@/components/shared/ui/FormField";
import type { ValidationField } from "@/hooks/useFormValidation";
import { droneStyles as styles } from "@components/ui/map/MapScreen/styles/DroneSheet.styles";

type Props = {
  field: ValidationField;
  value: string;
  placeholder?: string;
  onChangeText: (value: string) => void;
};

export const SpecInput = ({
  field,
  value,
  placeholder,
  onChangeText,
}: Props) => {
  const [focused, setFocused] = useState(false);

  return (
    <ValidatedInput
      field={field}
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
