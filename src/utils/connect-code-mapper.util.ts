import { INTERNAL_SERVER_ERROR } from "http-response-status-code";
import {
  ConnectCode,
  CONNECT_NAME_TO_CODE,
  CONNECT_CODE_TO_HTTP,
  HTTP_TO_CONNECT_CODE,
} from "../constants";

/**
 * Maps an HTTP status code to a ConnectRPC / gRPC `ConnectCode`.
 *
 * @param {number} statusCode HTTP status code (e.g., `404`).
 * @returns {ConnectCode} Matching `ConnectCode` (defaults to `InvalidArgument` for 4xx or `Internal` for 5xx).
 *
 * @example
 * ```typescript
 * import { httpStatusToConnectCode, ConnectCode } from "@wthek/connect-interceptor";
 *
 * const code = httpStatusToConnectCode(404); // ConnectCode.NotFound
 * ```
 */
export function httpStatusToConnectCode(statusCode: number): ConnectCode {
  if (HTTP_TO_CONNECT_CODE[statusCode] !== undefined) {
    return HTTP_TO_CONNECT_CODE[statusCode];
  }
  if (statusCode >= 400 && statusCode < 500) {
    return ConnectCode.InvalidArgument;
  }
  return ConnectCode.Internal;
}

/**
 * Maps a numeric or string ConnectRPC / gRPC code to an HTTP status code.
 *
 * @param {number | string} code Numeric `ConnectCode` or lowercase Connect code name (e.g., `"not_found"`).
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
  const numeric =
    typeof code === "string"
      ? CONNECT_NAME_TO_CODE[code.toLowerCase()]
      : code;
  if (numeric !== undefined && CONNECT_CODE_TO_HTTP[numeric] !== undefined) {
    return CONNECT_CODE_TO_HTTP[numeric];
  }
  return INTERNAL_SERVER_ERROR;
}

