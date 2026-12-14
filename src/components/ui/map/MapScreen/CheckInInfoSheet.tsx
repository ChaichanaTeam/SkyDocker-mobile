import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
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

import { useCheckInSheetGesture } from "@/components/ui/map/MapScreen/hooks/useCheckInSheetGesture";
import { styles } from "@/components/ui/map/MapScreen/styles/CheckInInfoSheet.styles";
import type { CheckInInfoSheetProps } from "@/components/ui/map/MapScreen/types/types";
import {
  formatDistance,
  formatFlightTime,
  formatStartTime,
} from "@/components/ui/map/MapScreen/utils/checkInInfo";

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
  const ownDrone = isOwn
    ? checkIns.drones.find((drone) => drone.id === checkIns.activeDroneId)
    : undefined;
  const droneName = ownDrone?.label ?? "Drone";
  const phone = (isOwn ? checkIns.phone : null) || checkIn.contact;
  const specs = [
    {
      icon: "airplane-takeoff",
      label: "Start: ",
      value: formatStartTime(checkIn.start_at),
      accent: true,
    },
    {
      icon: "clock-outline",
      label: "Flight time: ",
      value: formatFlightTime(checkIn.time),
      accent: true,
    },
    {
      icon: "arrow-expand-vertical",
      label: "Height: ",
      value: formatDistance(checkIn.height),
      accent: false,
    },
    {
      icon: "map-marker-path",
      label: "Range: ",
      value: formatDistance(checkIn.range),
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
        <View style={styles.imageCard}>
          <Image
            contentFit="cover"
            placeholder={require("@assets/images/drone.png")}
            placeholderContentFit="cover"
            source={ownDrone?.photoUrl ?? require("@assets/images/drone.png")}
            style={styles.image}
          />
        </View>

        <TextField style={styles.droneName}>{droneName}</TextField>
        {phone ? <TextField style={styles.phone}>{phone}</TextField> : null}

        <View style={styles.specsGrid}>
          {[specs.slice(0, 2), specs.slice(2)].map((row) => (
            <View key={row[0].label} style={styles.specRow}>
              {row.map((spec) => (
                <View key={spec.label} style={styles.specItem}>
                  <MaterialCommunityIcons
                    color="#000000"
                    name={spec.icon}
                    size={16}
                  />
                  <TextField style={styles.specText}>
                    {spec.label}
                    <TextField
                      style={[styles.specText, spec.accent ? styles.specAccent : null]}
                    >
                      {spec.value}
                    </TextField>
                  </TextField>
                </View>
              ))}
            </View>
          ))}
        </View>

        {isOwn ? (
          <View style={styles.actions}>
            <ActiveCheckIn
              checkIns={checkIns}
              error={checkIns.error ?? actionError}
              isMutationPending={isMutationPending}
              onActionError={setActionError}
            />
          </View>
        ) : null}
      </View>
    </Animated.View>
  );
};
