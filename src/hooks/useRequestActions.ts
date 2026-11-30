import { getApiErrorMessages } from "@/utils/apiErrorMessages";
import { verificationWithdraw } from "@app/api/services/verification.service";
import * as SecureStore from "expo-secure-store";
import { useEffect, useRef, useState } from "react";
import { Alert } from "react-native";

const HIDDEN_KEY = "hidden_verification_requests";

const readHiddenIds = async (): Promise<number[]> => {
  try {
    const value: unknown = JSON.parse(
      (await SecureStore.getItemAsync(HIDDEN_KEY)) ?? "[]",
    );
    return Array.isArray(value)
      ? value.filter((id): id is number => typeof id === "number")
      : [];
  } catch {
    return [];
  }
};

export const useRequestActions = (reload: () => Promise<void>) => {
  const [hiddenIds, setHiddenIds] = useState<number[] | null>(null);
  const withdrawing = useRef(new Set<number>());

  useEffect(() => {
    readHiddenIds().then(setHiddenIds);
  }, []);

  const hide = async (requestId: number) => {
    const next = [...(await readHiddenIds()), requestId];
    try {
      await SecureStore.setItemAsync(HIDDEN_KEY, JSON.stringify(next));
      setHiddenIds(next);
    } catch {
      Alert.alert("Unable to remove request", "Please try again.");
    }
  };

  const withdraw = async (requestId: number) => {
    if (withdrawing.current.has(requestId)) return;
    withdrawing.current.add(requestId);
    try {
      await verificationWithdraw(requestId);
    } catch (error: unknown) {
      Alert.alert("Unable to withdraw request", getApiErrorMessages(error)[0]);
    } finally {
      await reload();
      withdrawing.current.delete(requestId);
    }
  };

  const confirmHide = (requestId: number) =>
    Alert.alert("Remove request?", "It will be hidden on this device.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => hide(requestId),
      },
    ]);

  const confirmWithdraw = (requestId: number) =>
    Alert.alert(
      "Withdraw request?",
      "The whole request with all its documents will be withdrawn.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Withdraw",
          style: "destructive",
          onPress: () => withdraw(requestId),
        },
      ],
    );

  return { hiddenIds, confirmHide, confirmWithdraw };
};
