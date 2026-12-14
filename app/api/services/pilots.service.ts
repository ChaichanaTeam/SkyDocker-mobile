import { apiRequest } from "@app/api/client";
import { DRONE_MODELS_CONFIG, PILOTS_CONFIG } from "@app/api/endpoints-config";
import {
  AddDronePayload,
  DroneModel,
  PilotDocument,
  PilotDrone,
  PilotProfile,
  UpdateProfilePayload,
} from "@app/api/types/pilots";
import {
  parseDroneModels,
  parseEmpty,
  parsePilotDocuments,
  parsePilotDrone,
  parsePilotDrones,
  parsePilotProfile,
} from "@app/api/validators/response";

export const getMyProfile = (): Promise<PilotProfile> =>
  apiRequest(PILOTS_CONFIG.ME(), { method: "GET" }, parsePilotProfile);

export const updateMyProfile = (
  payload: UpdateProfilePayload,
): Promise<PilotProfile> =>
  apiRequest(
    PILOTS_CONFIG.UPDATE_ME(),
    {
      method: "PATCH",
      body: payload,
    },
    parsePilotProfile,
  );

export const addMyDrone = (payload: AddDronePayload): Promise<PilotDrone> =>
  apiRequest(
    PILOTS_CONFIG.CREATE_DRONES(),
    { method: "POST", body: payload },
    parsePilotDrone,
  );

export const deleteMyDrone = (droneId: number): Promise<void> =>
  apiRequest(PILOTS_CONFIG.DELETE_DRONES(droneId), { method: "DELETE" }, parseEmpty);

export const getMyDocuments = (): Promise<PilotDocument[]> =>
  apiRequest(PILOTS_CONFIG.DOCUMENTS(), { method: "GET" }, parsePilotDocuments);

export const getMyDrones = (): Promise<PilotDrone[]> =>
  apiRequest(PILOTS_CONFIG.DRONES(), { method: "GET" }, parsePilotDrones);

export const getDroneModels = (): Promise<DroneModel[]> =>
  apiRequest(
    DRONE_MODELS_CONFIG.DRONE_LIST(),
    { method: "GET" },
    parseDroneModels,
  );
