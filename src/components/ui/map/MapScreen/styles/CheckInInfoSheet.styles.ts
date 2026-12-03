import { StyleSheet } from "react-native";

import { colors, typography } from "@/theme";

export const styles = StyleSheet.create({
  sheet: {
    backgroundColor: colors.backgroundWhite,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    bottom: 0,
    elevation: 12,
    left: 0,
    position: "absolute",
    right: 0,
    shadowColor: colors.checkInShadow,
    shadowOffset: { height: -2, width: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    zIndex: 10,
  },
  handleTouchArea: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 32,
  },
  handle: {
    backgroundColor: colors.checkInInfoAccent,
    borderRadius: 3,
    height: 5,
    width: 120,
  },
  content: {
    paddingBottom: 16,
    paddingHorizontal: 24,
  },
  phone: {
    color: colors.checkInInfoMuted,
    fontFamily: typography.interRegular,
    fontSize: 14,
    marginTop: 4,
    textAlign: "center",
  },
  actions: {
    marginTop: 16,
  },
  specAccent: {
    color: colors.checkInInfoAccent,
  },
});
