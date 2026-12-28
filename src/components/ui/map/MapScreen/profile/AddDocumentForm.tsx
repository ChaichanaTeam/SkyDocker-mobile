import { ActivityIndicator, Pressable } from "react-native";

import { TextField } from "@/components/shared/ui/Text/TextField";
import { useDocuments, useVerificationRequest } from "@/hooks/useDocuments";
import { useProfile } from "@/hooks/useProfile";
import { profileStyles as styles } from "@components/ui/map/MapScreen/styles/ProfileSheet.styles";

import { AddDocumentFormBody } from "@/components/ui/map/MapScreen/profile/AddDocumentFormBody";

type Props = { onDone: () => void };

export const AddDocumentForm = ({ onDone }: Props) => {
  const profileState = useProfile();
  const documentsState = useDocuments();
  const requestsState = useVerificationRequest();

  if (profileState.loading || documentsState.loading || requestsState.loading)
    return <ActivityIndicator style={{ marginTop: 24 }} />;

  const {
    data: profile,
    error: profileError,
    reload: reloadProfile,
  } = profileState;
  const {
    data: documents,
    error: documentsError,
    reload: reloadDocuments,
  } = documentsState;
  const {
    data: requests,
    error: requestsError,
    reload: reloadRequests,
  } = requestsState;

  const error = profileError ?? documentsError ?? requestsError;

  if (error || !profile || !documents || !requests) {
    return (
      <Pressable
        onPress={() => {
          reloadProfile();
          reloadDocuments();
          reloadRequests();
        }}
      >
        <TextField style={styles.emptyText}>
          {error ?? "Failed to load profile"}. Tap to retry
        </TextField>
      </Pressable>
    );
  }

  if (requests.some((request) => request.status === "waiting"))
    return (
      <TextField style={styles.emptyText}>
        A verification request is already pending.
      </TextField>
    );

  return (
    <AddDocumentFormBody
      profile={profile}
      hasOperatorDocument={documents.some(
        (document) => document.document_type === "operator_number",
      )}
      onDone={onDone}
    />
  );
};
