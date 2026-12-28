import { ActivityIndicator, Pressable } from "react-native";

import { TextField } from "@/components/shared/ui/Text/TextField";
import { useVerificationRequest } from "@/hooks/useDocuments";
import { useProfile } from "@/hooks/useProfile";
import { profileStyles as styles } from "@components/ui/map/MapScreen/styles/ProfileSheet.styles";

import { AddDocumentFormBody } from "@/components/ui/map/MapScreen/profile/AddDocumentFormBody";

type Props = { onDone: () => void };

export const AddDocumentForm = ({ onDone }: Props) => {
  const profileState = useProfile();
  const requestsState = useVerificationRequest();

  if (profileState.loading || requestsState.loading)
    return <ActivityIndicator style={{ marginTop: 24 }} />;

  const {
    data: profile,
    error: profileError,
    reload: reloadProfile,
  } = profileState;
  const {
    data: requests,
    error: requestsError,
    reload: reloadRequests,
  } = requestsState;

  if (profileError || requestsError || !profile || !requests) {
    return (
      <Pressable
        onPress={() => {
          reloadProfile();
          reloadRequests();
        }}
      >
        <TextField style={styles.emptyText}>
          {profileError ?? requestsError ?? "Failed to load profile"}. Tap to
          retry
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

  return <AddDocumentFormBody profile={profile} onDone={onDone} />;
};
