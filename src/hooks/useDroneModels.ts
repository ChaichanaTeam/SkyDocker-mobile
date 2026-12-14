import { useAsyncResource } from "@/hooks/useAsyncResource";
import { getDroneModels } from "@app/api/services/pilots.service";

export const useDroneModels = () => useAsyncResource(getDroneModels);
