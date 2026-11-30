import { useAsyncResource } from "@/hooks/useAsyncResource";
import { getMyDocuments } from "@app/api/services/pilots.service";
import { verificationRequest } from "@app/api/services/verification.service";

export const useDocuments = () => useAsyncResource(getMyDocuments);
export const useVerificationRequest = () =>
  useAsyncResource(verificationRequest);
