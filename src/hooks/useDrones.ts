import { useAsyncResource } from "@/hooks/useAsyncResource";
import { getMyDrones } from "@app/api/services/pilots.service";

export const useDrones = () => useAsyncResource(getMyDrones);
