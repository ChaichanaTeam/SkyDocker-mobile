import { profileStyles as styles } from "@components/ui/map/MapScreen/styles/ProfileSheet.styles";
import { icons } from "@assets/icons";
import type { ReactNode } from "react";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

const DELETE_THRESHOLD = 100;

type SwipeToDeleteProps = {
  onDelete: () => void;
  children: ReactNode;
};

export const SwipeToDelete = ({ onDelete, children }: SwipeToDeleteProps) => {
  const translateX = useSharedValue(0);

  const pan = Gesture.Pan()
    .activeOffsetX(15)
    .failOffsetY([-10, 10])
    .onUpdate((event) => {
      translateX.value = Math.max(event.translationX, 0);
    })
    .onEnd(() => {
      if (translateX.value >= DELETE_THRESHOLD) scheduleOnRN(onDelete);
    })
    .onFinalize(() => {
      translateX.value = withSpring(0, { overshootClamping: true });
    });

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));
  const overlayStyle = useAnimatedStyle(() => ({
    opacity: Math.min(translateX.value / DELETE_THRESHOLD, 1),
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={cardStyle}>
        {children}
        <Animated.View
          pointerEvents="none"
          style={[styles.deleteOverlay, overlayStyle]}
        >
          <icons.Trash color="#FFFFFF" height={24} width={24} />
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
};
