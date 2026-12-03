import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import {
  BackHandler,
  Pressable,
  useWindowDimensions,
  View,
} from "react-native";
import type { AccessibilityActionEvent } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TextField } from "@/components/shared/ui/Text/TextField";
import { colors } from "@/theme";
import { DroneIcon } from "@assets/icons";

import { useCheckInSheetGesture } from "@/components/ui/map/MapScreen/hooks/useCheckInSheetGesture";
import { styles } from "@/components/ui/map/MapScreen/styles/CheckInInfoSheet.styles";
import { styles as cardStyles } from "@/components/ui/map/MapScreen/styles/DroneInfoSheet.styles";
import type { CheckInInfoSheetProps } from "@/components/ui/map/MapScreen/types/types";
import { formatFlightTime, formatStartTime } from "@/components/ui/map/MapScreen/utils/checkInInfo";

import { ActiveCheckIn } from "./ActiveCheckIn";

export const CheckInInfoSheet = ({
  checkIn,
  checkIns,
  isOwn,
  isMutationPending,
  onClose,
}: CheckInInfoSheetProps) => {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const [actionError, setActionError] = useState<string | null>(null);
  const isVisible = checkIn !== null;
  const { dragGesture, handleSheetLayout, sheetAnimatedStyle } =
    useCheckInSheetGesture({
      isVisible,
      onClose,
      resetKey: checkIn,
      windowHeight,
    });

  useEffect(() => {
    if (!isVisible) return;
    const backSubscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        onClose();
        return true;
      },
    );
    return () => backSubscription.remove();
  }, [isVisible, onClose]);

  const checkInId = checkIn?.id;
  useEffect(() => {
    setActionError(null);
  }, [checkInId]);

  const handleAccessibilityAction = useCallback(
    (event: AccessibilityActionEvent): void => {
      if (event.nativeEvent.actionName === "dismiss") onClose();
    },
    [onClose],
  );

  if (!checkIn) return null;

  // Others' drone is not in the API; only the own drone has a name.
  const droneName = isOwn
    ? (checkIns.drones.find((drone) => drone.id === checkIns.activeDroneId)
        ?.label ?? "Drone")
    : "Drone";
  const phone = (isOwn ? checkIns.phone : null) || checkIn.contact;
  const mission = checkIns.missions.find(
    (item) => item.id === checkIns.activeMissionId,
  );
  const specs = [
    {
      icon: "time-outline",
      label: "Start: ",
      value: formatStartTime(checkIn.start_at),
      accent: true,
    },
    {
      icon: "hourglass-outline",
      label: "Flight time: ",
      value: formatFlightTime(checkIn.time),
      accent: true,
    },
    {
      icon: "resize-outline",
      label: "Height: ",
      value: `${checkIn.height} m`,
      accent: false,
    },
    {
      icon: "navigate-outline",
      label: "Range: ",
      value: `${checkIn.range} m`,
      accent: false,
    },
  ] as const;

  return (
    <Animated.View
      onLayout={handleSheetLayout}
      style={[
        styles.sheet,
        { paddingBottom: Math.max(insets.bottom, 16) },
        sheetAnimatedStyle,
      ]}
    >
      <GestureDetector gesture={dragGesture}>
        <Pressable
          accessibilityActions={[
            { label: "Dismiss check-in information", name: "dismiss" },
          ]}
          accessibilityHint="Tap or swipe down to close check-in information"
          accessibilityLabel="Close check-in information"
          accessibilityRole="button"
          onAccessibilityAction={handleAccessibilityAction}
          onPress={onClose}
          style={styles.handleTouchArea}
        >
          <View style={styles.handle} />
        </Pressable>
      </GestureDetector>

      <View style={styles.content}>
        <View style={cardStyles.imageCard}>
          <DroneIcon color={colors.text5} height={56} width={58} />
        </View>

        <TextField style={cardStyles.droneName}>{droneName}</TextField>
        {phone ? <TextField style={styles.phone}>{phone}</TextField> : null}

        <View style={cardStyles.specsGrid}>
          {specs.map((spec) => (
            <View key={spec.label} style={cardStyles.specItem}>
              <Ionicons color={colors.text5} name={spec.icon} size={16} />
              <TextField style={cardStyles.specText}>
                {spec.label}
                <TextField
                  style={[cardStyles.specText, spec.accent ? styles.specAccent : null]}
                >
                  {spec.value}
                </TextField>
              </TextField>
            </View>
          ))}
        </View>

        {isOwn ? (
          <>
            <TextField style={cardStyles.currentMission}>
              <TextField style={cardStyles.summaryLabel}>
                Current Missions:{" "}
              </TextField>
              {mission?.label ?? "None"}
            </TextField>
            <View style={styles.actions}>
              <ActiveCheckIn
                checkIns={checkIns}
                error={checkIns.error ?? actionError}
                isMutationPending={isMutationPending}
                onActionError={setActionError}
              />
            </View>
          </>
        ) : null}
      </View>
    </Animated.View>
  );
};
