import type { CheckInMapMarker } from "@features/tracking/types/checkInMap";

export type CheckInMarkerProps = {
  checkIn: CheckInMapMarker;
  onPress?: (checkIn: CheckInMapMarker) => void;
};
