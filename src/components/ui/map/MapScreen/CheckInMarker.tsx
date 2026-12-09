import { useEffect, useState } from "react";
import { View } from "react-native";
import { Marker } from "react-native-maps";

import { DroneIcon } from "@assets/icons";
import { styles } from "@components/ui/map/MapScreen/styles/CheckInMarker.styles";
import {
  CHECK_IN_MARKER_TRACK_MS,
  CHECK_IN_STATUS_CONFIG,
} from "@features/tracking/constants/checkIn";
import type { CheckInMarkerProps } from "./types/CheckInMarker";

export const CheckInMarker = ({
  checkIn,
  onPress,
}: CheckInMarkerProps): React.JSX.Element => {
  const { backgroundColor, iconColor, label } =
    CHECK_IN_STATUS_CONFIG[checkIn.properties.status];
  const appearance = `${backgroundColor}|${iconColor}`;
  const [frozenAppearance, setFrozenAppearance] = useState<string | null>(null);

  // A snapshot taken before the SVG icon paints is blank, so track view changes
  // briefly after mount and after each appearance change, then freeze.
  useEffect(() => {
    const timer = setTimeout(
      () => setFrozenAppearance(appearance),
      CHECK_IN_MARKER_TRACK_MS,
    );
    return () => clearTimeout(timer);
  }, [appearance]);

  const handlePress = (): void => onPress(checkIn.properties.id);

  return (
    <Marker
      accessibilityLabel={`Drone check-in: ${label}`}
      coordinate={checkIn.coordinate}
      onPress={handlePress}
      tracksViewChanges={frozenAppearance !== appearance}
    >
      <View style={[styles.pin, { backgroundColor }]}>
        <DroneIcon color={iconColor} height={24} width={25} />
      </View>
    </Marker>
  );
};
