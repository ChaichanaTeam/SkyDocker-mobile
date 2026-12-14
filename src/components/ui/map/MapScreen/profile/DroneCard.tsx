import { Image } from "expo-image";
import { Pressable, View } from "react-native";

import { TextField } from "@/components/shared/ui/Text/TextField";
import type { PilotDrone } from "@app/api/types/pilots";
import { droneStyles as styles } from "@components/ui/map/MapScreen/styles/DroneSheet.styles";

type Props = { drone: PilotDrone; active: boolean; onPress: () => void };

export const DroneCard = ({ drone, active, onPress }: Props) => {
  const { model_name, speed, max_height } = drone.model;
  const subtitle = [styles.cardSubtitle, active && styles.cardSubtitleActive];
  const height =
    max_height >= 1000 ? `${max_height / 1000} km` : `${max_height} m`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={styles.card}
    >
      <Image
        contentFit="contain"
        placeholder={require("@assets/images/drone.png")}
        placeholderContentFit="contain"
        source={drone.model.photo_url}
        style={styles.image}
      />
      <View>
        <TextField style={[styles.cardTitle, active && styles.cardTitleActive]}>
          {model_name}
        </TextField>
        <TextField style={subtitle}>
          Speed: {Math.round(speed * 3.6)} km/h
        </TextField>
        <TextField style={subtitle}>Height: {height}</TextField>
      </View>
    </Pressable>
  );
};
