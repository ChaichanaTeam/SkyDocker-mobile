import { StyleSheet } from "react-native";

import { colors, typography } from "@/theme";

const shadow = {
  shadowColor: "#000",
  shadowOffset: { height: 3, width: 0 },
  shadowOpacity: 0.06,
  shadowRadius: 10,
  elevation: 2,
};

export const droneStyles = StyleSheet.create({
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: 28,
    marginBottom: 32,
    marginTop: 16,
    paddingHorizontal: 20,
  },
  title: {
    color: "#111111",
    flex: 1,
    fontFamily: typography.interRegular,
    fontSize: 22,
  },

  addRow: {
    ...shadow,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 36,
    flexDirection: "row",
    gap: 14,
    height: 70,
    marginBottom: 24,
  },
  addCircle: {
    alignItems: "center",
    borderColor: colors.pressableActive2,
    borderRadius: 35,
    borderWidth: 1,
    height: 70,
    justifyContent: "center",
    width: 70,
  },
  addText: {
    color: colors.checkInInfoAccent,
    fontFamily: typography.interRegular,
    fontSize: 16,
  },
  list: {
    gap: 30,
    marginTop: 12,
  },
  card: {
    ...shadow,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    flexDirection: "row",
    gap: 12,
    minHeight: 90,
    padding: 8,
  },
  image: {
    height: 74,
    width: 80,
  },
  cardTitle: {
    color: "#111111",
    fontFamily: typography.interRegular,
    fontSize: 18,
  },
  cardSubtitle: {
    color: "#B0ADAD",
    fontFamily: typography.interRegular,
    fontSize: 14,
  },
  cardTitleActive: {
    color: colors.checkInInfoAccent,
  },
  cardSubtitleActive: {
    color: "#9DBBE0",
  },

  form: {
    gap: 10,
    paddingHorizontal: 20,
  },
  label: {
    color: "#111111",
    fontFamily: typography.interBold,
    fontSize: 12,
    marginLeft: 18,
    marginTop: 14,
  },
  select: {
    ...shadow,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    flexDirection: "row",
    height: 48,
    justifyContent: "space-between",
    paddingHorizontal: 18,
  },
  selectText: {
    color: "#111111",
    fontFamily: typography.interRegular,
    fontSize: 13,
  },
  placeholder: {
    color: "#BDB9B9",
  },
  options: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginTop: 6,
    maxHeight: 220,
    overflow: "hidden",
  },
  option: {
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  specRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  spec: {
    gap: 6,
    width: "29.4%",
  },
  specLabel: {
    color: "#111111",
    fontFamily: typography.interRegular,
    fontSize: 12,
    marginLeft: 4,
  },
  specBox: {
    ...shadow,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    height: 38,
    justifyContent: "center",
    width: "100%",
  },
  specInput: {
    ...shadow,
    backgroundColor: "#FFFFFF",
    borderColor: "transparent",
    borderRadius: 8,
    borderWidth: 1,
    color: "#111111",
    fontSize: 12,
    height: 38,
    paddingHorizontal: 4,
    paddingVertical: 0,
    textAlign: "center",
    width: "100%",
  },
  specValue: {
    color: "#BDB9B9",
    fontFamily: typography.interRegular,
    fontSize: 12,
  },
  checkboxRow: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  checkboxDisabled: {
    opacity: 0.4,
  },
  checkbox: {
    ...shadow,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 4,
    height: 18,
    justifyContent: "center",
    width: 18,
  },
  input: {
    ...shadow,
    backgroundColor: "#FFFFFF",
    borderColor: "transparent",
    borderRadius: 18,
    borderWidth: 1,
    color: "#111111",
    fontSize: 13,
    height: 48,
    paddingHorizontal: 18,
    width: "100%",
  },
  done: {
    alignSelf: "flex-end",
    backgroundColor: colors.checkInInfoAccent,
    marginTop: 12,
  },
});
