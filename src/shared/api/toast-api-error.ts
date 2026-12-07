import { toast } from "sonner";
import { describeApiFailure } from "./describe-api-failure";

export function toastApiError(error: unknown) {
  toast.error(describeApiFailure(error));
}
