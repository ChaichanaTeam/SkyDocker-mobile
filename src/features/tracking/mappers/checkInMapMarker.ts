import type { CheckInFeature } from "@app/api/types/checkIn";
import { CHECK_IN_STATUS_CONFIG } from "@features/tracking/constants/checkIn";
import type { CheckInMapMarker } from "@features/tracking/types/checkInMap";

export const isCheckInVisible = (feature: CheckInFeature): boolean =>
  CHECK_IN_STATUS_CONFIG[feature.properties.status].visible;

export const toCheckInMapMarker = (feature: CheckInFeature): CheckInMapMarker => {
  const [longitude, latitude] = feature.geometry.coordinates;
  return {
    key: String(feature.properties.id),
    coordinate: { longitude, latitude },
    properties: feature.properties,
  };
};
