import { z } from "zod";
import type {
  AddDronePayload,
  DroneCategory,
  DroneModel,
} from "@app/api/types/pilots";
import { requiredText, wholeNumber } from "./common.schema";

// Class mark by take-off mass in grams. C4 and heavier is set by an admin.
const CATEGORY_LIMITS: { below: number; category: DroneCategory }[] = [
  { below: 250, category: "c0" },
  { below: 900, category: "c1" },
  { below: 4000, category: "c2" },
  { below: 25000, category: "c3" },
];

export const getCategory = (grams: number) =>
  Number.isSafeInteger(grams) && grams > 0
    ? CATEGORY_LIMITS.find(({ below }) => grams < below)?.category
    : undefined;

const weight = wholeNumber("Weight").refine(
  (grams) => !!getCategory(grams),
  "Drones of 25 kg or more require an admin.",
);
const serialNumber = requiredText("Serial number");
const customDrone = z
  .object({
    manufacturer: requiredText("Manufacturer"),
    model_name: requiredText("Model"),
    serialNumber,
    mtom: weight,
    max_height: wholeNumber("Height"),
    max_range: wholeNumber("Range"),
    speed: wholeNumber("Speed"),
  })
  .transform(({ serialNumber, ...custom_model }) => ({
    serial_number: serialNumber,
    custom_model,
    category: getCategory(custom_model.mtom)!,
    is_drone_modified: false,
  }));

export function droneSchema(
  models: DroneModel[],
  custom: boolean,
  modified: boolean,
): z.ZodType<AddDronePayload> {
  if (custom) return customDrone;
  return z
    .object({
      manufacturer: requiredText("Manufacturer").refine(
        (value) => models.some((model) => model.manufacturer === value),
        "Select a manufacturer.",
      ),
      modelId: z
        .int("Select a valid drone model.")
        .positive("Select a valid drone model."),
      serialNumber,
      mass: modified ? weight : z.undefined().optional(),
    })
    .transform(({ manufacturer, modelId, serialNumber, mass }, ctx) => {
      const model = models.find(
        (m) => m.id === modelId && m.manufacturer === manufacturer,
      );
      const category = model && getCategory(mass ?? model.mtom);
      if (!category) {
        ctx.addIssue({
          code: "custom",
          path: ["modelId"],
          message: model
            ? "This weight requires an admin."
            : "Select a valid drone model.",
        });
        return z.NEVER;
      }
      return {
        model_id: modelId,
        category,
        serial_number: serialNumber,
        is_drone_modified: modified,
        ...(modified && { mtom_override: mass }),
      };
    });
}
