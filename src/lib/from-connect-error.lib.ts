import { KitHttpError } from "http-error-kit";
import {
  connectCodeToHttpStatus,
  parseConnectError,
  statusPhrase,
} from "../utils";

/**
 * Converts an error from a Connect or gRPC call into a `KitHttpError`, to throw from an
 * HTTP route. Returns `null` for anything else, so other errors can be handled as usual.
 *
 * Recognised: a `ConnectError` from `@connectrpc/connect`, a `@grpc/grpc-js`
 * `ServiceError`, and the Connect protocol's JSON error body
 * (`{ code: "not_found", message: "..." }`). The status follows the Connect protocol
 * specification, and `details.connectCode` keeps the numeric code.
 *
 * @param {unknown} error Error caught from a ConnectRPC or gRPC client call.
 * @returns {KitHttpError | null} Equivalent `KitHttpError`, or `null` if unrecognized.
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
  const parsed = parseConnectError(error);
  if (!parsed) return null;

  const status = connectCodeToHttpStatus(parsed.code);
  return new KitHttpError(status, parsed.message || statusPhrase(status), {
    connectCode: parsed.code,
  });
}
