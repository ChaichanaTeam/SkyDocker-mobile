import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { useRef, useState } from "react";
import { Pressable, Switch, View } from "react-native";

import { Button } from "@/components/shared/ui/Button/Button";
import {
  FieldError,
  invalidBorder,
  ValidatedInput,
} from "@/components/shared/ui/FormField";
import { useFormValidation } from "@/hooks/useFormValidation";
import {
  availableDocuments,
  documentSchema,
  fileSchema,
  type DocumentFile,
} from "@/validators/document.schema";
import { TextField } from "@/components/shared/ui/Text/TextField";
import { colors } from "@/theme";
import { getApiErrorMessages } from "@/utils/apiErrorMessages";
import { ALLOWED_MIME_TYPES } from "@/validators/types/documentTypes";
import {
  previewVerification,
  submitVerification,
} from "@app/api/services/verification.service";
import type {
  PilotProfile,
  VerificationDocumentType,
} from "@app/api/types/pilots";
import { profileStyles as styles } from "@components/ui/map/MapScreen/styles/ProfileSheet.styles";

import { DocumentTypeSelect } from "./DocumentTypeSelect";

type Props = { onDone: () => void };

export const AddDocumentFormBody = ({
  profile,
  hasOperatorDocument,
  onDone,
}: Props & { profile: PilotProfile; hasOperatorDocument: boolean }) => {
  const needsPilotNumber = !profile.pilot_number?.trim();
  const documentOptions = availableDocuments(hasOperatorDocument);
  const [fullname, setFullName] = useState(
    `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim(),
  );
  const [phone, setPhone] = useState(profile.phone_number ?? "");
  const [pilotNumber, setPilotNumber] = useState("");
  const [docType, setDocType] = useState<VerificationDocumentType | null>(
    hasOperatorDocument ? null : "operator_number",
  );
  const [file, setFile] = useState<DocumentFile | null>(null);
  const [fileName, setFileName] = useState("");
  const [keepDocuments, setKeepDocuments] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const lock = useRef(false);
  const [fileError, setFileError] = useState<string>();
  const form = useFormValidation(
    documentSchema(profile.pilot_number, hasOperatorDocument),
    {
      fullname,
      phone,
      pilotNumber: needsPilotNumber ? pilotNumber : undefined,
      docType,
      file,
      fileName,
      keepDocuments,
    },
  );
  const fileField = form.field("file");
  const pickFile = async () => {
    if (lock.current) return;
    lock.current = true;
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [...ALLOWED_MIME_TYPES],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled) return;
      const parsed = fileSchema.safeParse(result.assets[0]);
      setErrors([]);
      setFile(parsed.data ?? null);
      setFileName(parsed.data?.name ?? "");
      setFileError(parsed.error?.issues[0]?.message);
      fileField.onBlur();
    } catch {
      setFile(null);
      setFileName("");
      setFileError("Could not read the file. Choose another file.");
    } finally {
      lock.current = false;
    }
  };

  const submit = async () => {
    if (lock.current) return;
    const data = form.validate();
    if (!data) return;
    lock.current = true;
    setSubmitting(true);
    setErrors([]);
    try {
      const preview = await previewVerification(data.preview);
      await submitVerification(preview.verification_token, [data.item]);

      setSent(true);
    } catch (e) {
      setErrors(getApiErrorMessages(e));
    } finally {
      lock.current = false;
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <View style={styles.successBox}>
        <Ionicons
          color={colors.pressableActive1}
          name="checkmark-circle-outline"
          size={56}
        />
        <TextField style={styles.cardTitle}>Sent for review</TextField>
        <TextField style={styles.successText}>
          We are checking your document. Once approved, it will appear in
          Documents.
        </TextField>
        <Button text="Done" onPress={onDone} />
      </View>
    );
  }

  return (
    <>
      <TextField style={styles.sectionTitle}>Documents</TextField>

      <View pointerEvents={submitting ? "none" : "auto"} style={styles.form}>
        <ValidatedInput
          field={form.field("fullname")}
          style={styles.input}
          value={fullname}
          onChangeText={(value) => {
            setErrors([]);
            setFullName(value);
          }}
          placeholder="Full name"
          autoCapitalize="words"
        />
        <ValidatedInput
          field={form.field("phone")}
          style={styles.input}
          value={phone}
          onChangeText={(value) => {
            setErrors([]);
            setPhone(value);
          }}
          placeholder="Phone number"
          keyboardType="phone-pad"
        />

        {needsPilotNumber && (
          <ValidatedInput
            field={form.field("pilotNumber")}
            style={styles.input}
            value={pilotNumber}
            onChangeText={(value) => {
              setErrors([]);
              setPilotNumber(value);
            }}
            placeholder="Pilot number"
            autoCapitalize="none"
            autoCorrect={false}
          />
        )}

        <DocumentTypeSelect
          field={form.field("docType")}
          value={docType}
          options={documentOptions}
          locked={!hasOperatorDocument}
          onChange={(value) => {
            setErrors([]);
            setDocType(value);
          }}
        />

        <Pressable
          onPress={pickFile}
          style={[
            styles.fileRow,
            (fileError || fileField.error) && invalidBorder,
          ]}
        >
          <View style={styles.fileIconBox}>
            <Ionicons
              color={colors.pressableActive1}
              name={file ? "document-attach-outline" : "add"}
              size={24}
            />
          </View>
          <TextField style={styles.fileRowText}>
            {file ? file.name : "Add documents missing doc's"}
          </TextField>
          <Ionicons color="#9A9A9A" name="chevron-forward" size={18} />
        </Pressable>

        <FieldError
          field={{ ...fileField, error: fileError ?? fileField.error }}
        />
        {file && (
          <ValidatedInput
            field={form.field("fileName")}
            style={styles.input}
            value={fileName}
            onChangeText={(value) => {
              setErrors([]);
              setFileName(value);
            }}
            placeholder="File name"
            autoCapitalize="none"
            autoCorrect={false}
          />
        )}

        <View style={styles.switchRow}>
          <TextField style={styles.switchText}>
            Keep documents for my organizer after approval
          </TextField>
          <Switch
            value={keepDocuments}
            onValueChange={(value) => {
              setErrors([]);
              setKeepDocuments(value);
            }}
            trackColor={{ true: colors.pressableActive1 }}
          />
        </View>

        {errors.map((msg, i) => (
          <TextField key={i} style={styles.errorText}>
            {msg}
          </TextField>
        ))}

        <Button
          text="Send for review"
          onPress={submit}
          loading={submitting}
        />
      </View>
    </>
  );
};
