import { getApiErrorMessages } from "@/utils/apiErrorMessages";
import { deleteMyDrone } from "@app/api/services/pilots.service";
import { useRef } from "react";
import { Alert } from "react-native";

export const useDroneActions = (reload: () => Promise<void>) => {
  const deleting = useRef(new Set<number>());

  const remove = async (droneId: number) => {
    if (deleting.current.has(droneId)) return;
    deleting.current.add(droneId);
    try {
      await deleteMyDrone(droneId);
    } catch (error: unknown) {
      Alert.alert("Unable to delete drone", getApiErrorMessages(error)[0]);
    } finally {
      await reload();
      deleting.current.delete(droneId);
    }
  };

  const confirmDelete = (droneId: number) =>
    Alert.alert("Delete drone?", "It will be removed from your fleet.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => remove(droneId),
      },
    ]);

  return { confirmDelete };
};
