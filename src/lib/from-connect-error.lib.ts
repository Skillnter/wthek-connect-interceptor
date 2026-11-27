import { KitHttpError } from "http-error-kit";
import {
  connectCodeToHttpStatus,
  isKnownConnectCode,
  resolveConnectMessage,
} from "../utils";

/**
 * Converts a ConnectRPC / gRPC-shaped error (`{ code, message, rawMessage? }`) into a `KitHttpError`.
 * Prefers `rawMessage` when present (matching `@connectrpc/connect`'s `ConnectError`).
 * Returns `null` if the input is not a recognized Connect/gRPC error.
 *
 * @param {unknown} error Error caught from a ConnectRPC client or service call.
 * @returns {KitHttpError | null} Equivalent `KitHttpError` instance, or `null` if unrecognized.
 *
 * @example
 * ```typescript
 * import { ConnectError, Code } from "@connectrpc/connect";
 * import { fromConnectError } from "@wthek/connect-interceptor";
 *
 * const kitError = fromConnectError(new ConnectError("User missing", Code.NotFound));
 * // kitError.statusCode === 404, kitError.message === "User missing"
 * ```
 */
export function fromConnectError(error: unknown): KitHttpError | null {
  if (typeof error !== "object" || error === null || !("code" in error)) {
    return null;
  }

  const rawCode = (error as { code: unknown }).code;
  const rawMessage = resolveConnectMessage(error);
  if (rawMessage === null || !isKnownConnectCode(rawCode)) {
    return null;
  }

  return new KitHttpError(connectCodeToHttpStatus(rawCode), rawMessage, {
    connectCode: rawCode,
  });
}
