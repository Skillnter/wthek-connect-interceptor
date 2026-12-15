import { ConnectError } from "@connectrpc/connect";
import { isKitError, serializeKitError } from "http-error-kit";
import { getStatusDescription } from "http-response-status-code";
import { CONNECT_NAME_TO_CODE } from "../constants";
import type { ConnectCode } from "../constants";
import type { IKitConnectInterceptorOptions } from "../interfaces";
import { KitConnectError } from "../classes";
import {
  httpStatusToConnectCode,
  toConnectCode,
} from "./connect-code-mapper.util";

/**
 * The reason phrase of an HTTP status (`"Not Found"`), or `"Error"` if it has none.
 *
 * @param {number} status HTTP status code.
 * @returns {string} The phrase.
 */
export function statusPhrase(status: number): string {
  return getStatusDescription(status) ?? "Error";
}

/**
 * Logs an intercepted error using `console.error` or a custom logger callback.
 *
 * @param {unknown} error Caught error value.
 * @param {IKitConnectInterceptorOptions["log"]} log Logger configuration.
 */
export function logConnectError(
  error: unknown,
  log: IKitConnectInterceptorOptions["log"],
): void {
  if (!log) return;
  if (typeof log === "function") {
    log(error);
  } else {
    console.error(error);
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/**
 * Picks the message to send: the kit error's own message, else the serialized body's
 * `detail`, `message` or `title`, else the status phrase.
 *
 * @param {unknown} error The original error.
 * @param {unknown} body The serialized body.
 * @param {number} status The HTTP status.
 * @returns {string} The message.
 */
function messageOf(error: unknown, body: unknown, status: number): string {
  if (isKitError(error) && error.message) return error.message;
  if (isRecord(body)) {
    for (const key of ["detail", "message", "title"]) {
      const value = body[key];
      if (typeof value === "string" && value) return value;
    }
  }
  return statusPhrase(status);
}

/**
 * Converts a caught error into the `ConnectError` to throw.
 *
 * A `ConnectError` is returned as it is. An `http-error-kit` error becomes a
 * `KitConnectError` with the mapped code, its message and its headers as metadata.
 * Other errors are converted only with `handleUnknownErrors`; otherwise they are
 * returned unchanged for Connect to handle.
 *
 * @param {unknown} error Caught error value.
 * @param {boolean} handleUnknownErrors Whether to convert errors that are not kit errors.
 * @returns {unknown} A `ConnectError`, or the original `error`.
 */
export function toKitConnectError(
  error: unknown,
  handleUnknownErrors: boolean,
): unknown {
  if (error instanceof ConnectError) return error;
  const out = serializeKitError(error, {
    handleUnknownErrors: handleUnknownErrors && !isKitError(error),
  });
  if (!out) return error;

  return new KitConnectError(
    messageOf(error, out.body, out.status),
    httpStatusToConnectCode(out.status),
    out.status,
    isRecord(out.body) ? out.body : undefined,
    { metadata: out.headers, cause: error },
  );
}

/** A Connect or gRPC error's code and message. */
type ParsedConnectError = { code: ConnectCode; message: string } | null;

/**
 * Reads a `@grpc/grpc-js` `ServiceError`: an `Error` with a numeric `code`, a
 * string `details` and an object `metadata`.
 *
 * @param {Record<string, unknown>} error Candidate error.
 * @returns {ParsedConnectError} Parsed error, or `null`.
 */
function parseServiceError(error: Record<string, unknown>): ParsedConnectError {
  const { code, details, metadata } = error;
  if (
    typeof code !== "number" ||
    typeof details !== "string" ||
    !isRecord(metadata)
  ) {
    return null;
  }
  const known = toConnectCode(code);
  return known === undefined ? null : { code: known, message: details };
}

/**
 * Reads the Connect protocol's JSON error body
 * (`{ code: "not_found", message?: string }`).
 *
 * @param {Record<string, unknown>} body Candidate body.
 * @returns {ParsedConnectError} Parsed error, or `null`.
 */
function parseErrorBody(body: Record<string, unknown>): ParsedConnectError {
  const { code, message } = body;
  if (
    typeof code !== "string" ||
    !Object.prototype.hasOwnProperty.call(CONNECT_NAME_TO_CODE, code) ||
    (message !== undefined && typeof message !== "string")
  ) {
    return null;
  }
  return {
    code: CONNECT_NAME_TO_CODE[code],
    message: (message as string | undefined) ?? "",
  };
}

/**
 * Reads the code and message of a Connect or gRPC error, or returns `null`.
 *
 * Recognised: a `ConnectError` (from either build of `@connectrpc/connect`), a
 * `@grpc/grpc-js` `ServiceError` (numeric `code`, `details`, `metadata`), and the Connect
 * protocol's JSON error body (`{ code: "not_found", message?: string }`).
 *
 * @param {unknown} error Candidate error.
 * @returns {{ code: ConnectCode; message: string } | null} Parsed error, or `null`.
 */
export function parseConnectError(error: unknown): ParsedConnectError {
  if (error instanceof ConnectError) {
    const code = toConnectCode(error.code);
    return code === undefined ? null : { code, message: error.rawMessage };
  }
  if (!isRecord(error)) return null;
  return error instanceof Error
    ? parseServiceError(error)
    : parseErrorBody(error);
}

/**
 * Wraps a server stream so an error thrown while it is read is converted too.
 *
 * @param {AsyncIterable<T>} source The handler's response messages.
 * @param {Function} convert Converts the error to throw.
 * @returns {AsyncIterable<T>} The same messages.
 */
export async function* convertStreamErrors<T>(
  source: AsyncIterable<T>,
  // eslint-disable-next-line no-unused-vars
  convert: (error: unknown) => unknown,
): AsyncIterable<T> {
  try {
    yield* source;
  } catch (error) {
    throw convert(error);
  }
}
