import { wholeNumber } from "./common.schema";
import type {
  CheckInCollection,
  CheckInFeature,
  CheckInPreview,
  CheckInPreviewRequest,
  CheckInStatus,
  CustomDroneCreateRequest,
} from "@app/api/types/checkIn";
import type {
  ActiveCheckIn,
  CheckInDraftValues,
  DroneOption,
  MissionOption,
} from "@features/tracking/types/checkIn";
import {
  CHECK_IN_LIMITS,
  CHECK_IN_STATUSES,
  COORDINATE_LIMITS,
  COUNTRY_TAG_PATTERN,
  CUSTOM_DRONE_MODEL,
  MIN_ENTITY_ID,
  PREVIEW_EXPIRY_MARGIN_MS,
} from "./constants/checkIn";
import type {
  CheckInPoint,
  ParsedPointFeature,
  PilotContact,
  ReceivedCheckInPreview,
} from "./types/checkIn";
import { z } from "zod";

const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const id = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isSafeInteger(value) &&
  value >= MIN_ENTITY_ID;
const tag = (value: unknown): value is string =>
  typeof value === "string" && COUNTRY_TAG_PATTERN.test(value);
const checkInStatus = (value: unknown): value is CheckInStatus =>
  typeof value === "string" &&
  CHECK_IN_STATUSES.some((status) => status === value);
const invalid = (): never => {
  throw new Error("The server returned invalid check-in data.");
};

const flightNumber = (key: keyof typeof CHECK_IN_LIMITS, limit?: number) => {
  const { min, max } = CHECK_IN_LIMITS[key];
  const unit = key === "weight" ? " g" : key === "duration" ? " min" : " m";
  return wholeNumber(
    key[0].toUpperCase() + key.slice(1),
    min,
    Math.min(max, limit ?? max),
    unit,
  );
};

export function draftRadius(range: string, drone?: DroneOption) {
  return (
    flightNumber("range", drone?.maxRangeM).safeParse(range).data ??
    drone?.maxRangeM ??
    null
  );
}

export function checkInSchema(
  drones: DroneOption[],
  privileges: string[],
  missions: MissionOption[],
) {
  return z
    .object({
      drone: z.string(),
      mission: z.string(),
      weight: z.string(),
      category: z.string(),
      height: z.string(),
      range: z.string(),
      duration: z.string(),
    })
    .transform((values, ctx) => {
      const drone = drones.find(
        (item) => id(item.id) && String(item.id) === values.drone,
      );
      const custom = values.drone === "custom";
      const mission = missions.find(
        (item) => id(item.id) && String(item.id) === values.mission,
      );
      const issue = (key: keyof CheckInDraftValues, message: string) =>
        ctx.addIssue({ code: "custom", path: [key], message });
      if (
        values.mission &&
        (!mission ||
          (mission.droneId !== null && mission.droneId !== drone?.id))
      )
        issue("mission", "Select a compatible mission.");
      if (!drone && !custom) issue("drone", "Select one of your drones.");
      const parse = (key: keyof typeof CHECK_IN_LIMITS, limit?: number) => {
        const result = flightNumber(key, limit).safeParse(values[key]);
        if (!result.success) {
          issue(key, result.error.issues[0].message);
          return z.NEVER;
        }
        return result.data;
      };
      const weight = custom ? parse("weight") : undefined;
      if (values.mission) return { drone, weight, mission, flight: undefined };
      const height = parse("height", drone?.maxHeightM);
      const category = values.category.toLowerCase();
      if (!privileges.includes(category))
        issue("category", "Select an available flying category.");
      const range = parse("range", drone?.maxRangeM);
      const duration = parse("duration");
      return {
        drone,
        weight,
        mission: undefined,
        flight: { height, category, range, duration },
      };
    });
}

export function validatePoint(point: CheckInPoint) {
  if (
    !Number.isFinite(point.longitude) ||
    Math.abs(point.longitude) > COORDINATE_LIMITS.longitude ||
    !Number.isFinite(point.latitude) ||
    Math.abs(point.latitude) > COORDINATE_LIMITS.latitude
  )
    throw new Error("Current GPS coordinates are invalid.");
}

export const buildPreviewRequest = (
  values: CheckInDraftValues,
  point: CheckInPoint,
  countryTag: string,
  drones: DroneOption[],
  privileges: string[],
  missions: MissionOption[],
): CheckInPreviewRequest => {
  validatePoint(point);
  if (!tag(countryTag))
    throw new Error("This country is not supported for check-ins.");
  const result = checkInSchema(drones, privileges, missions).safeParse(values);
  if (!result.success) throw new Error(result.error.issues[0].message);
  const { drone, mission, flight } = result.data;
  if (!drone) throw new Error("Select one of your drones.");
  const base = { country_tag: countryTag, drone_id: drone.id };
  if (mission) return { ...base, mission_id: mission.id };
  if (!flight) throw new Error("Select a compatible mission.");
  return {
    ...base,
    home_point: { lon: point.longitude, lat: point.latitude },
    ...flight,
  };
};

export const buildCustomDroneCreateRequest = (
  weight: string,
  serialNumber: string,
): CustomDroneCreateRequest => ({
  custom_model: {
    manufacturer: CUSTOM_DRONE_MODEL.manufacturer,
    model_name: CUSTOM_DRONE_MODEL.model_name,
    speed: CUSTOM_DRONE_MODEL.speed,
    mtom: flightNumber("weight").parse(weight),
    max_height: CUSTOM_DRONE_MODEL.max_height,
    max_range: CUSTOM_DRONE_MODEL.max_range,
  },
  serial_number: serialNumber,
  category: CUSTOM_DRONE_MODEL.category,
  is_drone_modified: CUSTOM_DRONE_MODEL.is_drone_modified,
});

export const parseCountry = (value: unknown): string =>
  record(value) && tag(value.country_tag) ? value.country_tag : invalid();
export const parseSupportedCountries = (value: unknown): string[] =>
  record(value) && Array.isArray(value.countries) && value.countries.every(tag)
    ? value.countries
    : invalid();
export const parsePilot = (value: unknown): PilotContact =>
  record(value) &&
  id(value.id) &&
  (typeof value.phone_number === "string" || value.phone_number === null)
    ? { phone_number: value.phone_number }
    : invalid();
const droneSchema = z.object({
  id: z.number().int().positive(),
  serial_number: z.string(),
  model: z.object({
    manufacturer: z.string(),
    model_name: z.string(),
    mtom: z.number().positive(),
    max_height: z.number().min(CHECK_IN_LIMITS.height.min),
    max_range: z.number().min(CHECK_IN_LIMITS.range.min),
    photo_url: z.string(),
  }),
  mtom_override: z.number().positive().nullable(),
});
export const parseDrone = (item: unknown): DroneOption => {
  const parsed = droneSchema.parse(item);
  return {
    id: parsed.id,
    label: `${parsed.model.manufacturer} ${parsed.model.model_name} (${parsed.serial_number})`,
    weightG: parsed.mtom_override ?? parsed.model.mtom,
    maxHeightM: parsed.model.max_height,
    maxRangeM: parsed.model.max_range,
    photoUrl: parsed.model.photo_url,
  };
};
export const parseDrones = (value: unknown): DroneOption[] => {
  if (!Array.isArray(value)) return invalid();
  return value.map(parseDrone);
};
export const parsePrivileges = (value: unknown): string[] => {
  if (!Array.isArray(value)) return invalid();
  return value
    .map((item) => {
      if (
        !record(item) ||
        typeof item.flying_privilege !== "string" ||
        !(item.expires_at === null || typeof item.expires_at === "string")
      )
        return invalid();
      return item.flying_privilege.toLowerCase();
    })
    .filter((privilege) => privilege !== "unknown");
};
export const parseMissions = (value: unknown): MissionOption[] => {
  if (
    !record(value) ||
    value.type !== "FeatureCollection" ||
    !Array.isArray(value.features)
  )
    return invalid();
  return value.features.map((feature) => {
    if (
      !record(feature) ||
      feature.type !== "Feature" ||
      !record(feature.properties) ||
      !id(feature.properties.id)
    )
      return invalid();
    const properties = feature.properties;
    const missionId = properties.id;
    if (!id(missionId)) return invalid();
    if (properties.drone_id != null && !id(properties.drone_id))
      return invalid();
    const droneId = id(properties.drone_id) ? properties.drone_id : null;
    const label =
      typeof properties.name === "string" && properties.name.trim()
        ? properties.name
        : `Mission ${properties.id}`;
    return { id: missionId, droneId, label };
  });
};
export const parsePreview = (value: unknown): CheckInPreview =>
  record(value) &&
  typeof value.checkin_token === "string" &&
  value.checkin_token.length > 0 &&
  id(value.expires_in)
    ? { checkin_token: value.checkin_token, expires_in: value.expires_in }
    : invalid();
export const previewIsValid = (
  preview: ReceivedCheckInPreview,
  now: number,
): boolean =>
  now <
  preview.receivedAt + preview.expires_in * 1000 - PREVIEW_EXPIRY_MARGIN_MS;

const parsePoint = (value: unknown): ParsedPointFeature => {
  if (
    !record(value) ||
    value.type !== "Feature" ||
    !record(value.geometry) ||
    value.geometry.type !== "Point" ||
    !Array.isArray(value.geometry.coordinates) ||
    value.geometry.coordinates.length !== 2 ||
    typeof value.geometry.coordinates[0] !== "number" ||
    Math.abs(value.geometry.coordinates[0]) > COORDINATE_LIMITS.longitude ||
    typeof value.geometry.coordinates[1] !== "number" ||
    Math.abs(value.geometry.coordinates[1]) > COORDINATE_LIMITS.latitude ||
    !record(value.properties)
  )
    return invalid();
  return [
    [value.geometry.coordinates[0], value.geometry.coordinates[1]],
    value.properties,
  ];
};

export const parseCheckInFeature = (value: unknown): CheckInFeature => {
  const [coordinates, p] = parsePoint(value);
  if (
    !id(p.id) ||
    !tag(p.country_tag) ||
    typeof p.country !== "string" ||
    typeof p.status !== "string" ||
    typeof p.contact !== "string" ||
    typeof p.range !== "number" ||
    typeof p.height !== "number" ||
    typeof p.time !== "number" ||
    typeof p.start_at !== "string" ||
    !Number.isFinite(Date.parse(p.start_at))
  )
    return invalid();
  return {
    type: "Feature",
    geometry: { type: "Point", coordinates },
    properties: {
      id: p.id,
      country_tag: p.country_tag,
      country: p.country,
      status: checkInStatus(p.status) ? p.status : "unknown",
      contact: p.contact,
      range: p.range,
      height: p.height,
      time: p.time,
      start_at: p.start_at,
    },
  };
};
// GET /pilots/me/check-ins/active returns the pilot shape: drone_id/mission_id/starts_at, no contact/country.
export const parseActiveCheckIn = (value: unknown): ActiveCheckIn => {
  const [coordinates, p] = parsePoint(value);
  if (
    !id(p.id) ||
    !id(p.drone_id) ||
    !(
      p.mission_id === null ||
      p.mission_id === undefined ||
      id(p.mission_id)
    ) ||
    !tag(p.country_tag) ||
    typeof p.status !== "string" ||
    typeof p.range !== "number" ||
    !(p.range > 0) ||
    typeof p.height !== "number" ||
    typeof p.time !== "number" ||
    typeof p.starts_at !== "string" ||
    !Number.isFinite(Date.parse(p.starts_at))
  )
    return invalid();
  return {
    droneId: p.drone_id,
    missionId: id(p.mission_id) ? p.mission_id : null,
    feature: {
      type: "Feature",
      geometry: { type: "Point", coordinates },
      properties: {
        id: p.id,
        country_tag: p.country_tag,
        country: p.country_tag,
        status: checkInStatus(p.status) ? p.status : "unknown",
        contact: "",
        range: p.range,
        height: p.height,
        time: p.time,
        start_at: p.starts_at,
      },
    },
  };
};
export const parseCheckInCollection = (value: unknown): CheckInCollection => {
  if (
    !record(value) ||
    value.type !== "FeatureCollection" ||
    !Array.isArray(value.features)
  )
    return invalid();
  return {
    type: "FeatureCollection",
    features: value.features.map(parseCheckInFeature),
  };
};
