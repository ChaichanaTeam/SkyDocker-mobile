import { TextField } from "@/components/shared/ui/Text/TextField";
import { colors } from "@/theme";
import { DOCUMENT_TYPE_TITLES } from "@/validators/types/documentTypes";
import {
  DocumentStatuses,
  VerificationDocumentType,
} from "@app/api/types/pilots";
import { profileStyles as styles } from "@components/ui/map/MapScreen/styles/ProfileSheet.styles";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";

type DocumentCardProps = {
  document_type: string;
  uploaded_at: string;
  onPress?: () => void;
  status: Exclude<DocumentStatuses, "withdrawn">;
  reason?: string;
};

export const DocumentCard = ({
  document_type,
  uploaded_at,
  onPress,
  status,
  reason,
}: DocumentCardProps) => {
  const documentName = Object.prototype.hasOwnProperty.call(
    DOCUMENT_TYPE_TITLES,
    document_type,
  )
    ? DOCUMENT_TYPE_TITLES[document_type as VerificationDocumentType]
    : document_type;
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={
        onPress ? `Open ${documentName} document` : documentName
      }
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.iconBox}>
        <Ionicons
          color={colors.pressableActive1}
          name="document-text-outline"
          size={24}
        />
      </View>
      <View style={styles.cardTexts}>
        <View style={styles.cardTitleRow}>
          <TextField style={styles.cardTitle}>{documentName}</TextField>
          <View style={[styles.statusDot, styles[`statusDot_${status}`]]} />
        </View>
        <TextField style={styles.cardSubtitle}>
          {reason || `Uploaded ${new Date(uploaded_at).toLocaleDateString()}`}
        </TextField>
      </View>
      {onPress ? (
        <Ionicons color="#9A9A9A" name="chevron-forward" size={18} />
      ) : null}
    </Pressable>
  );
};
