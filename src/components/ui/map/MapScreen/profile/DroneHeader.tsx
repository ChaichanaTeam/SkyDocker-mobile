import type { ReactNode } from "react";
import { View } from "react-native";

import { TextField } from "@/components/shared/ui/Text/TextField";
import { droneStyles as styles } from "@components/ui/map/MapScreen/styles/DroneSheet.styles";

type Props = { title: string; children: ReactNode };

export const DroneHeader = ({ title, children }: Props) => (
  <View style={styles.header}>
    <TextField style={styles.title}>{title}</TextField>
    {children}
  </View>
);
