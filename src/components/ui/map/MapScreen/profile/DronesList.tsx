import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";

import { TextField } from "@/components/shared/ui/Text/TextField";
import { DroneCard } from "@/components/ui/map/MapScreen/profile/DroneCard";
import { DroneHeader } from "@/components/ui/map/MapScreen/profile/DroneHeader";
import { SwipeToDelete } from "@/components/ui/map/MapScreen/profile/SwipeToDelete";
import { useDroneActions } from "@/hooks/useDroneActions";
import { useDrones } from "@/hooks/useDrones";
import { colors } from "@/theme";
import { droneStyles } from "@components/ui/map/MapScreen/styles/DroneSheet.styles";
import { profileStyles as styles } from "@components/ui/map/MapScreen/styles/ProfileSheet.styles";

type Props = { onAddPress: () => void; onClose: () => void };

export const DronesList = ({ onAddPress, onClose }: Props) => {
  const [activeId, setActiveId] = useState<number | null>(null);
  const { data, loading, error, reload } = useDrones();
  const { confirmDelete } = useDroneActions(reload);

  return (
    <>
      <DroneHeader title="List of drones">
        <Ionicons color="#111111" name="options-outline" size={26} />
        <Pressable
          accessibilityLabel="Close"
          accessibilityRole="button"
          hitSlop={12}
          onPress={onClose}
        >
          <Ionicons color="#111111" name="close" size={26} />
        </Pressable>
      </DroneHeader>

      <Pressable
        accessibilityRole="button"
        onPress={onAddPress}
        style={droneStyles.addRow}
      >
        <View style={droneStyles.addCircle}>
          <Ionicons color={colors.pressableActive2} name="add" size={26} />
        </View>
        <TextField style={droneStyles.addText}>Add drone</TextField>
      </Pressable>

      {loading && <ActivityIndicator style={{ marginTop: 24 }} />}

      {!loading && error && (
        <Pressable onPress={reload}>
          <TextField style={styles.emptyText}>{error}. Tap to retry</TextField>
        </Pressable>
      )}

      {!loading && !error && data?.length === 0 && (
        <TextField style={styles.emptyText}>No drones yet here</TextField>
      )}

      {!loading && !error && data && data.length > 0 && (
        <View style={droneStyles.list}>
          {data.map((drone) => (
            <SwipeToDelete
              key={drone.id}
              onDelete={() => confirmDelete(drone.id)}
            >
              <DroneCard
                drone={drone}
                active={drone.id === (activeId ?? data[0].id)}
                onPress={() => setActiveId(drone.id)}
              />
            </SwipeToDelete>
          ))}
        </View>
      )}
    </>
  );
};
