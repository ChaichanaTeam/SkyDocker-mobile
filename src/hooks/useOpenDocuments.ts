import { getApiErrorMessages } from "@/utils/apiErrorMessages";
import { getMyDocuments } from "@app/api/services/pilots.service";
import type { PilotDocument } from "@app/api/types/pilots";
import * as WebBrowser from "expo-web-browser";
import { Alert } from "react-native";

const openDocument = async (document: PilotDocument) => {
  try {
    const documents = await getMyDocuments();
    const freshDocument = documents.find(
      (item) =>
        item.document_type === document.document_type &&
        item.size === document.size &&
        item.uploaded_at === document.uploaded_at,
    );

    if (!freshDocument) {
      throw new Error("This document is no longer available.");
    }

    await WebBrowser.openBrowserAsync(freshDocument.url);
  } catch (openError: unknown) {
    Alert.alert("Unable to open document", getApiErrorMessages(openError)[0]);
  }
};

export const useOpenDocuments = () => ({ openDocument });
