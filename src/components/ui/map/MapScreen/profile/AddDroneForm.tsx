import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable } from "react-native";

import { TextField } from "@/components/shared/ui/Text/TextField";
import { AddDroneFormBody } from "@/components/ui/map/MapScreen/profile/AddDroneFormBody";
import { DroneHeader } from "@/components/ui/map/MapScreen/profile/DroneHeader";
import { useDroneModels } from "@/hooks/useDroneModels";
import { profileStyles as styles } from "@components/ui/map/MapScreen/styles/ProfileSheet.styles";

type Props = { onBack: () => void; onDone: () => void };

export const AddDroneForm = ({ onBack, onDone }: Props) => {
  const { data: models, loading, error, reload } = useDroneModels();

  return (
    <>
      <DroneHeader title="Add new drone">
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          hitSlop={12}
          onPress={onBack}
        >
          <Ionicons color="#111111" name="chevron-back" size={26} />
        </Pressable>
      </DroneHeader>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 24 }} />
      ) : error || !models ? (
        <Pressable onPress={reload}>
          <TextField style={styles.emptyText}>
            {error ?? "Failed to load drone models"}. Tap to retry
          </TextField>
        </Pressable>
      ) : (
        <AddDroneFormBody models={models} onDone={onDone} />
      )}
    </>
  );
};
