import { INTERNAL_SERVER_ERROR } from "http-response-status-code";
import {
  ConnectCode,
  CONNECT_NAME_TO_CODE,
  CONNECT_CODE_TO_HTTP,
  HTTP_TO_CONNECT_CODE,
} from "../constants";

const has = (record: object, key: PropertyKey): boolean =>
  Object.prototype.hasOwnProperty.call(record, key);

/**
 * Maps an HTTP status code to a ConnectRPC / gRPC `ConnectCode`.
 *
 * @param {number} statusCode HTTP status code (e.g., `404`).
 * @returns {ConnectCode} Matching `ConnectCode` (defaults to `InvalidArgument` for 4xx or `Internal` otherwise).
 *
 * @example
 * ```typescript
 * import { httpStatusToConnectCode, ConnectCode } from "@wthek/connect-interceptor";
 *
 * const code = httpStatusToConnectCode(404); // ConnectCode.NotFound
 * ```
 */
export function httpStatusToConnectCode(statusCode: number): ConnectCode {
  if (has(HTTP_TO_CONNECT_CODE, statusCode)) {
    return HTTP_TO_CONNECT_CODE[statusCode];
  }
  if (statusCode >= 400 && statusCode < 500) {
    return ConnectCode.InvalidArgument;
  }
  return ConnectCode.Internal;
}

/**
 * Resolves a numeric code or a Connect code name (`"not_found"`, any case) to a `ConnectCode`.
 *
 * @param {number | string} code Candidate code.
 * @returns {ConnectCode | undefined} The code, or `undefined` if it is not a Connect error code.
 */
export function toConnectCode(code: number | string): ConnectCode | undefined {
  if (typeof code === "number") {
    return has(CONNECT_CODE_TO_HTTP, code) ? (code as ConnectCode) : undefined;
  }
  const name = code.toLowerCase();
  return has(CONNECT_NAME_TO_CODE, name)
    ? CONNECT_NAME_TO_CODE[name]
    : undefined;
}

/**
 * Maps a numeric or string ConnectRPC / gRPC code to an HTTP status code.
 *
 * @param {number | string} code Numeric `ConnectCode` or Connect code name (e.g., `"not_found"`).
 * @returns {number} Corresponding HTTP status code (defaults to `500` if unrecognized).
 *
 * @example
 * ```typescript
 * import { connectCodeToHttpStatus, ConnectCode } from "@wthek/connect-interceptor";
 *
 * connectCodeToHttpStatus(ConnectCode.NotFound); // 404
 * connectCodeToHttpStatus("invalid_argument"); // 400
 * ```
 */
export function connectCodeToHttpStatus(code: number | string): number {
  const numeric = toConnectCode(code);
  return numeric === undefined
    ? INTERNAL_SERVER_ERROR
    : CONNECT_CODE_TO_HTTP[numeric];
}
