import type { CheckInDraftValues, DroneOption, MissionOption } from "@features/tracking/types/checkIn";

import type {
  CheckInDropdownFieldKey,
  CheckInDropdownOption,
  CheckInFormFieldKey,
} from "./types";

export type UseCheckInFormParams = {
  onSubmit: (values: CheckInDraftValues, onCustomDroneCreated: (drone: DroneOption) => void) => Promise<void>;
  onChange: () => void;
  drones: DroneOption[];
  missions: MissionOption[];
  privileges: string[];
};

export type UseCheckInFormResult = {
  activeDropdown: CheckInDropdownFieldKey | null;
  formValues: CheckInDraftValues;
  isSubmitDisabled: boolean;
  isSubmitting: boolean;
  resetTransientState: () => void;
  selectDropdownOption: (
    fieldKey: CheckInDropdownFieldKey,
  ) => (option: CheckInDropdownOption) => void;
  submitError: string | null;
  submitForm: () => Promise<void>;
  toggleDropdown: (fieldKey: CheckInDropdownFieldKey) => void;
  updateField: (fieldKey: CheckInFormFieldKey) => (value: string) => void;
};
