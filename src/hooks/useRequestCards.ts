import type { VerificationDocument } from "@app/api/types/pilots";

const toCards = (
  requests: VerificationDocument[],
  status: "waiting" | "denied",
) =>
  requests
    .filter((request) => request.status === status)
    .flatMap((request) =>
      (request.document_types.length > 0
        ? request.document_types
        : ["Verification request"]
      ).map((documentType) => ({
        key: `${request.id}-${documentType}`,
        requestId: request.id,
        documentType,
        createdAt: request.created_at,
        reason: request.reason,
      })),
    );

export const useRequestCards = (
  requests: VerificationDocument[] | null,
  hiddenIds: number[] | null,
) => ({
  waiting: toCards(requests ?? [], "waiting"),
  denied: hiddenIds
    ? toCards(requests ?? [], "denied").filter(
        (card) => !hiddenIds.includes(card.requestId),
      )
    : [],
});
