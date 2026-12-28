import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

import {
  createCheckIn,
  createCustomDrone,
  endCheckIn,
  fetchActiveCheckIn,
  fetchDrones,
  fetchMissions,
  fetchPilot,
  fetchPrivileges,
  fetchSupportedCountries,
  previewCheckIn,
  resolveCountry,
} from "@app/api/services/checkIn.service";
import { isApiError } from "@app/api/types/apiError";
import type { CheckInFeature } from "@app/api/types/checkIn";
import { mapCheckInErrorToMessage } from "@features/tracking/mappers/checkInErrorMapper";
import type {
  ActiveCheckIn,
  CachedCustomDrone,
  CheckInDraftValues,
  CheckInMutation,
  CheckInSession,
  DroneOption,
  MissionOption,
} from "@features/tracking/types/checkIn";
import type { UserCoordinates } from "@features/tracking/types/types";
import {
  buildCustomDroneCreateRequest,
  buildPreviewRequest,
  checkInSchema,
  validatePoint,
  previewIsValid,
} from "@validators/checkIn.schema";

const isAmbiguousMutationFailure = (error: unknown): boolean =>
  isApiError(error) &&
  (error.kind === "timeout" ||
    error.kind === "cancelled" ||
    error.kind === "network" ||
    error.kind === "invalid-response");

const isAmbiguousCreateFailure = (error: unknown): boolean =>
  isAmbiguousMutationFailure(error) ||
  (isApiError(error) &&
    error.kind === "http" &&
    (error.status === 408 ||
      error.status === 409 ||
      (error.status >= 500 && error.status < 600)));

export const useCheckIns = (
  getFreshCoordinates: () => Promise<UserCoordinates>,
  onChanged: () => void,
): CheckInSession => {
  const [drones, setDrones] = useState<DroneOption[]>([]);
  const [missions, setMissions] = useState<MissionOption[]>([]);
  const [privileges, setPrivileges] = useState<string[]>([]);
  const [phone, setPhone] = useState<string | null>(null);
  const [active, setActive] = useState<CheckInFeature | null>(null);
  const [activeDroneId, setActiveDroneId] = useState<number | null>(null);
  const [activeMissionId, setActiveMissionId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [mutation, setMutation] = useState<CheckInMutation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uncertain, setUncertain] = useState(false);
  const customDrone = useRef<CachedCustomDrone | null>(null);
  const lock = useRef(false);
  const revision = useRef(0);
  const loadGeneration = useRef(0);

  const applyActive = useCallback((current: ActiveCheckIn | null) => {
    setActive(current?.feature ?? null);
    setActiveDroneId(current?.droneId ?? null);
    setActiveMissionId(current?.missionId ?? null);
  }, []);

  const reconcileActive = useCallback(async () => {
    const current = await fetchActiveCheckIn();
    applyActive(current);
    setUncertain(false);
    return current;
  }, [applyActive]);

  const refreshActive = useCallback(async () => {
    if (lock.current)
      throw new Error("Wait for the current check-in request to finish.");
    const requestRevision = revision.current;
    const current = await fetchActiveCheckIn();
    if (requestRevision === revision.current && !lock.current) {
      applyActive(current);
      setUncertain(false);
    }
    return current?.feature ?? null;
  }, [applyActive]);

  const reload = useCallback(() => {
    if (lock.current) return;
    const generation = ++loadGeneration.current;
    const isCurrent = () => generation === loadGeneration.current;
    setLoading(true);
    setError(null);
    revision.current += 1;
    const activeRequest = fetchActiveCheckIn()
      .then((activeCheckIn) => {
        if (isCurrent()) applyActive(activeCheckIn);
      })
      .catch((caught) => {
        if (isCurrent()) setError(mapCheckInErrorToMessage(caught, "load"));
      });
    const pilotRequest = Promise.all([
      fetchPilot(),
      fetchDrones(),
      fetchMissions(),
      fetchPrivileges(),
    ])
      .then(([pilot, ownDrones, ownMissions, ownPrivileges]) => {
        if (!isCurrent()) return;
        setPhone(pilot.phone_number);
        setDrones(ownDrones);
        setMissions(ownMissions);
        setPrivileges([...new Set(ownPrivileges)]);
      })
      .catch((caught) => {
        if (isCurrent()) setError(mapCheckInErrorToMessage(caught, "load"));
      });
    void Promise.all([activeRequest, pilotRequest]).then(() => {
      if (isCurrent()) setLoading(false);
    });
  }, [applyActive]);

  useFocusEffect(
    useCallback(() => {
      customDrone.current = null;
      reload();
      return () => {
        loadGeneration.current += 1;
        revision.current += 1;
      };
    }, [reload]),
  );

  // The fleet is edited in the profile sheet, which never blurs the map screen.
  const refreshDrones = useCallback(async () => {
    try {
      setDrones(await fetchDrones());
    } catch (caught) {
      setError(mapCheckInErrorToMessage(caught, "load"));
    }
  }, []);

  const invalidatePreview = useCallback(() => {
    revision.current += 1;
  }, []);

  const create = useCallback(
    async (
      values: CheckInDraftValues,
      onCustomDroneCreated?: (drone: DroneOption) => void,
    ): Promise<void> => {
      if (lock.current) return;
      if (uncertain)
        throw new Error("Check-in status is uncertain. Refresh status first.");
      if (active)
        throw new Error("End your active check-in before starting another.");
      if (!phone?.trim())
        throw new Error(
          "Add a phone number to your pilot profile before check-in.",
        );
      const parsed = checkInSchema(drones, privileges, missions).safeParse(
        values,
      );
      if (!parsed.success) throw new Error(parsed.error.issues[0].message);
      lock.current = true;
      setMutation("preview");
      setError(null);
      invalidatePreview();
      const previewRevision = revision.current;
      let createStarted = false;
      try {
        const point = await getFreshCoordinates();
        if (previewRevision !== revision.current) return;
        validatePoint(point);
        const [country, supported] = await Promise.all([
          resolveCountry(point.longitude, point.latitude),
          fetchSupportedCountries(),
        ]);
        if (!supported.includes(country))
          throw new Error(`Check-ins are not available in ${country}.`);
        if (previewRevision !== revision.current) return;
        let previewValues = values;
        let previewDrones = drones;
        if (values.drone === "custom") {
          const savedDrone =
            customDrone.current?.weight === values.weight &&
            drones.some((drone) => drone.id === customDrone.current?.drone.id)
              ? customDrone.current.drone
              : await createCustomDrone(
                  buildCustomDroneCreateRequest(
                    values.weight,
                    `CUSTOM-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
                  ),
                );
          customDrone.current = { weight: values.weight, drone: savedDrone };
          setDrones((current) =>
            current.some((drone) => drone.id === savedDrone.id)
              ? current
              : [...current, savedDrone],
          );
          previewValues = {
            ...values,
            drone: String(savedDrone.id),
            weight: String(savedDrone.weightG),
          };
          previewDrones = [
            ...drones.filter((drone) => drone.id !== savedDrone.id),
            savedDrone,
          ];
          onCustomDroneCreated?.(savedDrone);
        }
        if (previewRevision !== revision.current) return;
        const request = buildPreviewRequest(
          previewValues,
          point,
          country,
          previewDrones,
          privileges,
          missions,
        );
        const receivedAt = Date.now();
        const response = await previewCheckIn(request);
        if (previewRevision !== revision.current) return;
        if (!previewIsValid({ ...response, receivedAt }, Date.now())) {
          throw new Error("Preview expired. Please try again.");
        }
        createStarted = true;
        setMutation("create");
        const created = await createCheckIn(response.checkin_token);
        setActive(created);
        // Create response has no drone/mission; take them from the previewed values.
        setActiveDroneId(request.drone_id);
        setActiveMissionId("mission_id" in request ? request.mission_id : null);
        onChanged();
      } catch (caught) {
        if (!createStarted && previewRevision !== revision.current) return;
        if (createStarted && isAmbiguousCreateFailure(caught)) {
          try {
            const current = await reconcileActive();
            if (current) {
              onChanged();
              return;
            }
          } catch {
            /* status still unknown */
          }
          setUncertain(true);
          throw new Error(
            "Creation status is uncertain. Check-in status will be checked before trying again.",
          );
        }
        throw new Error(
          mapCheckInErrorToMessage(
            caught,
            createStarted ? "create" : "preview",
          ),
        );
      } finally {
        lock.current = false;
        setMutation(null);
      }
    },
    [
      active,
      drones,
      getFreshCoordinates,
      invalidatePreview,
      missions,
      onChanged,
      phone,
      privileges,
      reconcileActive,
      uncertain,
    ],
  );

  const finish = useCallback(async (): Promise<void> => {
    if (lock.current || !active) return;
    if (uncertain)
      throw new Error("Check-in status is uncertain. Refresh status first.");
    lock.current = true;
    revision.current += 1;
    setMutation("end");
    try {
      await endCheckIn();
      applyActive(null);
      onChanged();
    } catch (caught) {
      if (
        isAmbiguousMutationFailure(caught) ||
        (isApiError(caught) && caught.kind === "http" && caught.status === 404)
      ) {
        try {
          const current = await reconcileActive();
          if (!current) {
            onChanged();
            return;
          }
        } catch {
          /* status still unknown */
        }
        setUncertain(true);
        throw new Error(
          "Ending status is uncertain. Refresh check-in status before trying again.",
        );
      }
      throw new Error(mapCheckInErrorToMessage(caught, "end"));
    } finally {
      lock.current = false;
      setMutation(null);
    }
  }, [active, applyActive, onChanged, reconcileActive, uncertain]);

  return {
    active,
    activeDroneId,
    activeMissionId,
    create,
    drones,
    error,
    finish,
    invalidatePreview,
    loading,
    missions,
    mutation,
    phone,
    privileges,
    refreshActive,
    refreshDrones,
    reload,
    uncertain,
  };
};
