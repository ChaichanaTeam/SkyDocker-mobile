import { ActivityIndicator, Pressable, View } from "react-native";

import { TextField } from "@/components/shared/ui/Text/TextField";
import { DocumentCard } from "@/components/ui/map/MapScreen/profile/DocumentCard";
import { SwipeToDelete } from "@/components/ui/map/MapScreen/profile/SwipeToDelete";
import { useDocuments, useVerificationRequest } from "@/hooks/useDocuments";
import { useOpenDocuments } from "@/hooks/useOpenDocuments";
import { useRequestActions } from "@/hooks/useRequestActions";
import { useRequestCards } from "@/hooks/useRequestCards";
import { profileStyles as styles } from "@components/ui/map/MapScreen/styles/ProfileSheet.styles";

export const DocumentsList = () => {
  const { data, loading, error, reload } = useDocuments();
  const { openDocument } = useOpenDocuments();
  const {
    data: requests,
    loading: requestsLoading,
    error: requestsError,
    reload: reloadRequests,
  } = useVerificationRequest();
  const { hiddenIds, confirmHide, confirmWithdraw } =
    useRequestActions(reloadRequests);

  const { waiting, denied } = useRequestCards(requests, hiddenIds);
  const isEmpty =
    !loading &&
    !requestsLoading &&
    !error &&
    !requestsError &&
    data?.length === 0 &&
    waiting.length === 0 &&
    denied.length === 0;

  return (
    <>
      <TextField style={styles.sectionTitle}>Documents</TextField>

      {(loading || requestsLoading) && (
        <ActivityIndicator style={{ marginTop: 24 }} />
      )}

      {!loading && error && (
        <Pressable onPress={reload}>
          <TextField style={styles.emptyText}>{error}. Tap to retry</TextField>
        </Pressable>
      )}

      {!requestsLoading && requestsError && (
        <Pressable onPress={reloadRequests}>
          <TextField style={styles.emptyText}>
            {requestsError}. Tap to retry
          </TextField>
        </Pressable>
      )}

      {isEmpty && (
        <TextField style={styles.emptyText}>No documents yet here</TextField>
      )}

      {waiting.length > 0 && (
        <>
          <TextField style={styles.sectionLabel}>
            Waiting for approval
          </TextField>
          <View style={styles.list}>
            {waiting.map((card) => (
              <SwipeToDelete
                key={card.key}
                onDelete={() => confirmWithdraw(card.requestId)}
              >
                <DocumentCard
                  document_type={card.documentType}
                  uploaded_at={card.createdAt}
                  status="waiting"
                />
              </SwipeToDelete>
            ))}
          </View>
        </>
      )}

      {!loading && !error && data && data.length > 0 && (
        <>
          <TextField style={styles.sectionLabel}>Approved</TextField>
          <View style={styles.list}>
            {data.map((document) => (
              <DocumentCard
                key={document.url}
                document_type={document.document_type}
                uploaded_at={document.uploaded_at}
                onPress={() => openDocument(document)}
                status="approved"
              />
            ))}
          </View>
        </>
      )}

      {denied.length > 0 && (
        <>
          <TextField style={styles.sectionLabel}>Denied</TextField>
          <View style={styles.list}>
            {denied.map((card) => (
              <SwipeToDelete
                key={card.key}
                onDelete={() => confirmHide(card.requestId)}
              >
                <DocumentCard
                  document_type={card.documentType}
                  uploaded_at={card.createdAt}
                  reason={card.reason}
                  status="denied"
                />
              </SwipeToDelete>
            ))}
          </View>
        </>
      )}
    </>
  );
};
