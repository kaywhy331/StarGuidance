import "server-only";
import { isLocalRuntimeAdapterAuthorized } from "@/lib/hosted-runtime";

// The experimental chart must never be exposed through a hosted runtime.
export function roomEnabled() {
  return process.env.STARGUIDANCE_ROOM_PREVIEW === "true" && isLocalRuntimeAdapterAuthorized();
}
