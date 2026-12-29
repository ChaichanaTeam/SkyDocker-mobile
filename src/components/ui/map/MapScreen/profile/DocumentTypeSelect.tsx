import { FieldError, invalidBorder } from "@/components/shared/ui/FormField";
import type { ValidationField } from "@/hooks/useFormValidation";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { TextField } from "@/components/shared/ui/Text/TextField";
import { DOCUMENT_TYPE_TITLES } from "@/validators/types/documentTypes";
import type { VerificationDocumentType } from "@app/api/types/pilots";
import { profileStyles as styles } from "@components/ui/map/MapScreen/styles/ProfileSheet.styles";

type Props = {
  field: ValidationField;
  value: VerificationDocumentType | null;
  options: VerificationDocumentType[];
  locked?: boolean;
  onChange: (value: VerificationDocumentType) => void;
};

export const DocumentTypeSelect = ({
  field,
  value,
  options,
  locked,
  onChange,
}: Props) => {
  const [open, setOpen] = useState(false);

  return (
    <View>
      <Pressable
        disabled={locked}
        onPress={() => {
          if (open) field.onBlur();
          setOpen(!open);
        }}
        style={[styles.selectRow, field.error && invalidBorder]}
      >
        <TextField
          style={value ? styles.selectValue : styles.selectPlaceholder}
        >
          {value ? DOCUMENT_TYPE_TITLES[value] : "Document type"}
        </TextField>
        {!locked && (
          <Ionicons
            color="#9A9A9A"
            name={open ? "chevron-up" : "chevron-down"}
            size={18}
          />
        )}
      </Pressable>
      <FieldError field={field} />

      {open && (
        <View style={styles.selectList}>
          {options.map((option) => (
            <Pressable
              key={option}
              onPress={() => {
                onChange(option);
                field.onBlur();
                setOpen(false);
              }}
              style={styles.selectOption}
            >
              <TextField style={styles.selectValue}>
                {DOCUMENT_TYPE_TITLES[option]}
              </TextField>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
};
