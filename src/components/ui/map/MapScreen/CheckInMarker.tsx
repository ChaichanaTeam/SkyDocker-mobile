import { useEffect, useState } from "react";
import { View } from "react-native";
import { Marker } from "react-native-maps";

import { DroneIcon } from "@assets/icons";
import { styles } from "@components/ui/map/MapScreen/styles/CheckInMarker.styles";
import { CHECK_IN_STATUS_CONFIG } from "@features/tracking/constants/checkIn";
import type { CheckInMarkerProps } from "./types/CheckInMarker";

export const CheckInMarker = ({
  checkIn,
  onPress,
}: CheckInMarkerProps): React.JSX.Element => {
  const { backgroundColor, iconColor, label } =
    CHECK_IN_STATUS_CONFIG[checkIn.properties.status];
  const [isLaidOut, setIsLaidOut] = useState(false);
  const [tracksViewChanges, setTracksViewChanges] = useState(true);

  useEffect(() => {
    if (!isLaidOut) return;
    setTracksViewChanges(true);
    const frame = requestAnimationFrame(() => setTracksViewChanges(false));
    return () => cancelAnimationFrame(frame);
  }, [backgroundColor, iconColor, isLaidOut]);

  const handlePress = () => onPress?.(checkIn);
  const handleLayout = () => setIsLaidOut(true);

  return (
    <Marker
      accessibilityLabel={`Drone check-in: ${label}`}
      coordinate={checkIn.coordinate}
      onPress={onPress ? handlePress : undefined}
      tracksViewChanges={tracksViewChanges}
    >
      <View
        onLayout={handleLayout}
        style={[styles.pin, { backgroundColor }]}
      >
        <DroneIcon color={iconColor} height={24} width={25} />
      </View>
    </Marker>
  );
};
