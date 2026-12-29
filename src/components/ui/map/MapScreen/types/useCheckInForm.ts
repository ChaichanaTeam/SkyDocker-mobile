import type {
  CheckInDraftValues,
  DroneOption,
  MissionOption,
} from "@features/tracking/types/checkIn";

export type UseCheckInFormParams = {
  onSubmit: (
    values: CheckInDraftValues,
    onCustomDroneCreated: (drone: DroneOption) => void,
  ) => Promise<void>;
  onChange: () => void;
  drones: DroneOption[];
  missions: MissionOption[];
  privileges: string[];
};
