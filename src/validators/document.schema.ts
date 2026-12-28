import { z } from "zod";
import { requiredText } from "./common.schema";
import {
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
  PRIVILEGE_TYPES,
} from "./types/documentTypes";
import type { VerificationDocumentType } from "@app/api/types/pilots";

const fullName = z
  .string()
  .trim()
  .transform((value) => value.replace(/\s+/g, " "))
  .refine(
    (value) =>
      /^\p{L}[\p{L}\p{M}]*(?:(?:\.[ '’ʼ-]?|[ '’ʼ-])\p{L}[\p{L}\p{M}]*)+\.?$/u.test(value) &&
      value.includes(" "),
    "Enter your first and last name.",
  )
  .transform((value) => {
    const [first_name, ...rest] = value.split(" ");
    return { first_name, last_name: rest.join(" ") };
  })
  .pipe(
    z.object({
      first_name: requiredText("First name"),
      last_name: requiredText("Last name"),
    }),
  );

const phone = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s()-]/g, ""))
  .pipe(z.e164("Enter a valid international phone number."));

const extensions = new Map([
  ["pdf", "application/pdf"],
  ["jpg", "image/jpeg"],
  ["jpeg", "image/jpeg"],
  ["png", "image/png"],
]);
const withExtension = (name: string, mime: string) => {
  if (extensions.get(name.slice(name.lastIndexOf(".") + 1).toLowerCase()) === mime)
    return name;
  const extension = [...extensions].find(([, type]) => type === mime)?.[0];
  return name + "." + extension;
};
const validName = (name: string) =>
  !!name.slice(0, name.lastIndexOf(".")).replace(/[. ]/g, "") &&
  !/[\p{Cc}\\/]/u.test(name);
export const fileSchema = z
  .object(
    {
      uri: z.string().min(1, "Select a file."),
      name: z.string(),
      mimeType: z.enum(ALLOWED_MIME_TYPES, "Choose PDF, JPEG or PNG."),
      size: z
        .int("Cannot verify file size.")
        .positive("The file is empty.")
        .max(MAX_FILE_SIZE_BYTES, "File size must not exceed 10 MB."),
    },
    { error: "Select a file." },
  )
  .transform((file) => ({
    ...file,
    name: withExtension(file.name.trim(), file.mimeType),
  }))
  .refine((file) => validName(file.name), "Choose a file with a valid name.");
export type DocumentFile = z.infer<typeof fileSchema>;

export const availableDocuments = (
  hasOperatorDocument: boolean,
): VerificationDocumentType[] =>
  hasOperatorDocument ? PRIVILEGE_TYPES : ["operator_number"];

export function documentSchema(
  number: string | null,
  hasOperatorDocument: boolean,
) {
  const options = availableDocuments(hasOperatorDocument);
  return z
    .object({
      fullname: fullName,
      phone,
      pilotNumber: number?.trim()
        ? z.undefined().optional()
        : requiredText("Pilot number"),
      docType: z.enum(options, "Select an available document type."),
      file: fileSchema,
      fileName: z.string(),
      keepDocuments: z.boolean(),
    })
    .refine(
      ({ fileName, file }) =>
        !/\p{Cc}/u.test(fileName) &&
        validName(withExtension(fileName.trim() || file.name, file.mimeType)),
      {
        path: ["fileName"],
        message: "Use a valid file name.",
        when: ({ value }) =>
          z.object({ file: fileSchema, fileName: z.string() }).safeParse(value)
            .success,
      },
    )
    .transform(
      ({
        fullname,
        phone,
        pilotNumber,
        docType,
        file,
        fileName,
        keepDocuments,
      }) => {
        const name = withExtension(
          fileName.trim() || file.name,
          file.mimeType,
        );
        return {
          preview: {
            ...fullname,
            phone_number: phone,
            ...(pilotNumber && { pilot_number: pilotNumber }),
            document_types: [docType],
            keep_documents: keepDocuments,
          },
          item: { type: docType, file: { ...file, name } },
        };
      },
    );
}
