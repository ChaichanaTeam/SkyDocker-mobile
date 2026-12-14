export type VerificationDocumentType =
  | "privilege_a1"
  | "privilege_a2"
  | "privilege_a3"
  | "privilege_sts01"
  | "privilege_sts02"
  | "operator_number";

export type FlyingPrivilege = Exclude<
  VerificationDocumentType,
  "operator_number"
>;

export type DocumentStatuses = "approved" | "denied" | "waiting" | "withdrawn";

export type DroneCategory =
  | "unknown"
  | "pb"
  | "c0"
  | "c1"
  | "c2"
  | "c3"
  | "c4"
  | "c5"
  | "c6";

export type OperationalCategory =
  | "unknown"
  | "open"
  | "specific"
  | "certified";

export type PilotProfile = {
  id: number;
  first_name: string | null;
  last_name: string | null;
  email: string;
  phone_number: string | null;
  pilot_number: string | null;
  show_to_public: boolean;
};

export type UpdateProfilePayload = Partial<{
  phone_number: string;
  show_to_public: boolean;
}>;

export type VerificationDocument = {
  id: number;
  status: DocumentStatuses;
  document_types: string[];
  reason: string;
  created_at: string;
  verified_at: string;
};

export type PilotDocument = {
  document_type: string;
  size: number;
  uploaded_at: string;
  url: string;
};

export type VerificationPreviewPayload = {
  first_name: string;
  last_name: string;
  phone_number: string;
  pilot_number?: string;
  keep_documents: boolean;
  document_types: VerificationDocumentType[];
};

export interface VerificationPreviewResponse {
  verification_token: string;
  expires_in: number;
}

export interface VerificationRequest {
  id: number;
  pilot_id: number;
  status: string;
  first_name: string;
  last_name: string;
}

export type DroneModel = {
  id: number;
  manufacturer: string;
  model_name: string;
  is_model_verified: boolean;
  category: OperationalCategory;
  speed: number;
  mtom: number;
  max_height: number;
  max_range: number;
  photo_url: string;
};

export type CustomDroneModel = {
  manufacturer: string;
  model_name: string;
  speed: number;
  mtom: number;
  max_height: number;
  max_range: number;
};

export type PilotDrone = {
  id: number;
  serial_number: string;
  category: DroneCategory;
  is_drone_modified: boolean;
  mtom_override: number | null;
  flight_time: number | null;
  model: DroneModel;
};

export type AddDronePayload = {
  model_id?: number;
  custom_model?: CustomDroneModel;
  serial_number: string;
  category: DroneCategory;
  is_drone_modified?: boolean;
  mtom_override?: number;
};

export type PickedFile = { uri: string; name: string; mimeType: string };

export type VerificationItem = {
  type: VerificationDocumentType;
  file: PickedFile;
};

export type ApiErrorDetail = {
  loc: (string | number)[];
  msg: string;
  type: string;
  input?: unknown;
};
