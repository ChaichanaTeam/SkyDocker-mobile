import { useCallback, useEffect, useRef, useState } from "react";

import type { CheckInMapMarker } from "@features/tracking/types/checkInMap";

type UseCheckInSelectionParams = {
  checkIns: CheckInMapMarker[];
  activeCheckInId: number | null;
  /** Runs before a popup opens: clears other overlays. */
  onOpen: () => void;
  /** Runs after the popup closes. */
  onClose: () => void;
};

export const useCheckInSelection = ({
  checkIns,
  activeCheckInId,
  onOpen,
  onClose,
}: UseCheckInSelectionParams) => {
  const [selectedCheckInId, setSelectedCheckInId] = useState<number | null>(
    null,
  );

  const isOwnCheckInSelected =
    selectedCheckInId !== null && selectedCheckInId === activeCheckInId;
  const selectedCheckIn =
    checkIns.find((marker) => marker.properties.id === selectedCheckInId)
      ?.properties ?? null;

  const showCheckInInfo = useCallback(
    (id: number): void => {
      onOpen();
      setSelectedCheckInId(id);
    },
    [onOpen],
  );

  const showActiveCheckIn = useCallback((): void => {
    if (activeCheckInId !== null) showCheckInInfo(activeCheckInId);
  }, [activeCheckInId, showCheckInInfo]);

  const closeCheckInInfo = useCallback((): void => {
    setSelectedCheckInId(null);
    onClose();
  }, [onClose]);

  // Own check-in ended, or the marker left the map: close its popup.
  const previousActiveId = useRef(activeCheckInId);
  useEffect(() => {
    const endedOwn =
      previousActiveId.current !== null &&
      activeCheckInId === null &&
      selectedCheckInId === previousActiveId.current;
    previousActiveId.current = activeCheckInId;
    if (selectedCheckInId !== null && (endedOwn || !selectedCheckIn))
      closeCheckInInfo();
  }, [activeCheckInId, closeCheckInInfo, selectedCheckIn, selectedCheckInId]);

  return {
    selectedCheckInId,
    selectedCheckIn,
    isOwnCheckInSelected,
    showCheckInInfo,
    showActiveCheckIn,
    closeCheckInInfo,
  };
};
