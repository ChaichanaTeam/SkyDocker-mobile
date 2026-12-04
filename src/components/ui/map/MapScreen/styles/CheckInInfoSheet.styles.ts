import { StyleSheet } from "react-native";

import { colors, typography } from "@/theme";

export const styles = StyleSheet.create({
  sheet: {
    backgroundColor: colors.main1,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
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
    paddingHorizontal: 26,
  },
  imageCard: {
    alignSelf: "center",
    backgroundColor: colors.backgroundWhite,
    borderColor: "#E8E8E8",
    borderRadius: 45,
    borderWidth: StyleSheet.hairlineWidth,
    boxShadow: "0px 4px 4px #E8E8E8",
    height: 150,
    marginTop: 8,
    width: 150,
  },
  image: {
    borderRadius: 45,
    height: "100%",
    width: "100%",
  },
  droneName: {
    color: "#000000",
    fontFamily: typography.interExtraBold,
    fontSize: 20,
    lineHeight: 20,
    marginTop: 16,
    textAlign: "center",
  },
  phone: {
    color: colors.checkInInfoMuted,
    fontFamily: typography.interRegular,
    fontSize: 14,
    marginTop: 8,
    textAlign: "center",
  },
  specsGrid: {
    marginTop: 16,
    paddingHorizontal: 8,
    paddingVertical: 16,
    rowGap: 16,
  },
  specRow: {
    columnGap: 44,
    flexDirection: "row",
  },
  specItem: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    gap: 8,
  },
  specText: {
    color: "#000000",
    flexShrink: 1,
    fontFamily: typography.interExtraBold,
    fontSize: 13,
    lineHeight: 16,
  },
  specAccent: {
    color: colors.checkInInfoAccent,
  },
  currentMission: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 8,
  },
  currentMissionLabel: {
    color: colors.checkInInfoMuted,
    fontFamily: typography.interBold,
    fontSize: 14,
    lineHeight: 17,
  },
  currentMissionValue: {
    color: "#000000",
    flexShrink: 1,
    fontFamily: typography.interBold,
    fontSize: 14,
    lineHeight: 17,
  },
  actions: {
    marginTop: 16,
  },
});
