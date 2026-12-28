import { useFormValidation } from "@/hooks/useFormValidation";
import { checkInSchema } from "@/validators/checkIn.schema";
import { useCallback, useEffect, useRef, useState } from "react";

import type { CheckInDraftValues } from "@features/tracking/types/checkIn";
import { DEFAULT_CHECK_IN_FORM_VALUES } from "../constants/checkInForm";
import type {
  CheckInDropdownFieldKey,
  CheckInDropdownOption,
  CheckInFormFieldKey,
} from "../types/types";
import type { UseCheckInFormParams } from "../types/useCheckInForm";

export const useCheckInForm = ({
  onSubmit,
  onChange,
  drones,
  missions,
  privileges,
}: UseCheckInFormParams) => {
  const [activeDropdown, setActiveDropdown] =
    useState<CheckInDropdownFieldKey | null>(null);
  const [formValues, setFormValues] = useState<CheckInDraftValues>(
    DEFAULT_CHECK_IN_FORM_VALUES,
  );
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const submitLock = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    if (formValues.drone || drones.length === 0) return;
    if (drones.length === 1) {
      const drone = drones[0];
      onChange();
      setFormValues((current) => ({
        ...current,
        drone: String(drone.id),
        mission: "",
        weight: String(drone.weightG),
        category: privileges.length === 1 ? privileges[0] : "",
      }));
    }
  }, [drones, formValues.drone, onChange, privileges]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const { field, validate, reset } = useFormValidation(
    checkInSchema(drones, privileges, missions),
    formValues,
  );

  const updateField = useCallback(
    (fieldKey: CheckInFormFieldKey) =>
      (value: string): void => {
        onChange();
        setSubmitError(null);
        setFormValues((currentValues) => ({
          ...currentValues,
          [fieldKey]: value,
        }));
      },
    [onChange],
  );

  const toggleDropdown = useCallback(
    (fieldKey: CheckInDropdownFieldKey): void => {
      if (activeDropdown) field(activeDropdown).onBlur();
      setActiveDropdown((currentFieldKey) =>
        currentFieldKey === fieldKey ? null : fieldKey,
      );
    },
    [activeDropdown, field],
  );

  const selectDropdownOption = useCallback(
    (fieldKey: CheckInDropdownFieldKey) =>
      (option: CheckInDropdownOption): void => {
        onChange();
        setSubmitError(null);
        field(fieldKey).onBlur();
        setFormValues((current) => {
          const flight = current.mission
            ? { category: "", height: "", range: "", duration: "" }
            : {};
          if (fieldKey === "mission") {
            const mission = missions.find(
              (item) => String(item.id) === option.value,
            );
            const missionDrone = drones.find(
              (item) => item.id === mission?.droneId,
            );
            return mission
              ? {
                  ...current,
                  ...(missionDrone && {
                    drone: String(missionDrone.id),
                    weight: String(missionDrone.weightG),
                  }),
                  mission: option.value,
                  category: mission.category ?? "",
                  height:
                    mission.height === undefined ? "" : String(mission.height),
                  range:
                    mission.range === undefined ? "" : String(mission.range),
                  duration:
                    mission.duration === undefined
                      ? ""
                      : String(mission.duration),
                }
              : { ...current, ...flight, mission: "" };
          }
          if (fieldKey !== "drone")
            return { ...current, [fieldKey]: option.value };
          const drone = drones.find((item) => String(item.id) === option.value);
          return {
            ...current,
            ...flight,
            drone: option.value,
            mission: "",
            weight: drone ? String(drone.weightG) : "",
          };
        });
        setActiveDropdown(null);
      },
    [drones, missions, onChange, field],
  );

  const resetTransientState = useCallback((): void => {
    reset();
    setActiveDropdown(null);
    setSubmitError(null);
  }, [reset]);

  const submitForm = useCallback(async (): Promise<void> => {
    if (!mounted.current || submitLock.current || !validate()) {
      return;
    }

    submitLock.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await onSubmit(formValues, (drone) => {
        setFormValues((current) =>
          current.drone === "custom" && current.weight === formValues.weight
            ? {
                ...current,
                drone: String(drone.id),
                weight: String(drone.weightG),
              }
            : current,
        );
      });
      if (!mounted.current) return;
      setActiveDropdown(null);
    } catch (error: unknown) {
      if (!mounted.current) return;
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Could not create check-in. Please try again.",
      );
    } finally {
      submitLock.current = false;
      if (mounted.current) setIsSubmitting(false);
    }
  }, [formValues, validate, onSubmit]);

  return {
    activeDropdown,
    formValues,
    field,
    isSubmitting,
    resetTransientState,
    selectDropdownOption,
    submitError,
    submitForm,
    toggleDropdown,
    updateField,
  };
};
