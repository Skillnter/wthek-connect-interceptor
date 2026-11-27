import { isKitHttpError, isKitGeneralError } from "http-error-kit";
import {
  INTERNAL_SERVER_ERROR,
  getStatusDescription,
} from "http-response-status-code";
import {
  ConnectCode,
  CONNECT_NAME_TO_CODE,
  CONNECT_CODE_TO_HTTP,
} from "../constants";
import type { IKitConnectInterceptorOptions } from "../interfaces";
import { KitConnectError } from "../classes";
import { httpStatusToConnectCode } from "./connect-code-mapper.util";

/**
 * Extracts the unprefixed message from a ConnectRPC / gRPC error object.
 *
 * @param {object} error Error-like object with `message` and optional `rawMessage`.
 * @returns {string | null} Extracted string message, or `null` if invalid.
 */
export function resolveConnectMessage(error: object): string | null {
  const rawMessageProp = (error as { rawMessage?: unknown }).rawMessage;
  const candidate =
    typeof rawMessageProp === "string"
      ? rawMessageProp
      : (error as { message?: unknown }).message;
  return typeof candidate === "string" ? candidate : null;
}

/**
 * Checks whether `rawCode` is a recognized numeric or string ConnectRPC / gRPC code.
 *
 * @param {unknown} rawCode Candidate code value.
 * @returns {boolean} `true` if `rawCode` maps to a known HTTP status code.
 */
export function isKnownConnectCode(
  rawCode: unknown,
): rawCode is number | string {
  if (typeof rawCode === "number") {
    return CONNECT_CODE_TO_HTTP[rawCode] !== undefined;
  }
  if (typeof rawCode === "string") {
    return CONNECT_NAME_TO_CODE[rawCode.toLowerCase()] !== undefined;
  }
  return false;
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

/**
 * Extracts `{ httpStatus, message, payload }` from a `KitHttpError` or `KitGeneralError`.
 *
 * @param {object} error A `KitHttpError` or `KitGeneralError` instance.
 * @returns {object} Resolved HTTP status, message, and JSON payload.
 */
export function extractKitErrorMeta(error: {
  message: string;
  getInputs: () => { statusCode?: unknown } | null | undefined;
  toJSON?: () => unknown;
}): {
  httpStatus: number;
  message: string;
  payload: Record<string, unknown>;
} {
  const httpStatus =
    (error.getInputs()?.statusCode as number | undefined) ??
    INTERNAL_SERVER_ERROR;
  const payload =
    typeof error.toJSON === "function"
      ? (error.toJSON() as Record<string, unknown>)
      : { message: error.message, statusCode: httpStatus };
  const message =
    (typeof payload.message === "string" && payload.message) ||
    (typeof payload.title === "string" && payload.title) ||
    error.message;

  return { httpStatus, message, payload };
}

/**
 * Converts a `KitHttpError`, `KitGeneralError`, or unknown error into a `KitConnectError`
 * (or returns the original error if `handleUnknownErrors` is `false`).
 *
 * @param {unknown} error Caught error value.
 * @param {boolean} handleUnknownErrors Whether to wrap non-Kit errors as `ConnectCode.Internal`.
 * @returns {unknown} A `KitConnectError` or the original `error` when unhandled.
 */
export function toKitConnectError(
  error: unknown,
  handleUnknownErrors: boolean,
): unknown {
  if (isKitHttpError(error) || isKitGeneralError(error)) {
    const { httpStatus, message, payload } = extractKitErrorMeta(error);
    return new KitConnectError(
      message,
      httpStatusToConnectCode(httpStatus),
      httpStatus,
      payload,
    );
  }

  if (!handleUnknownErrors) {
    return error;
  }

  return new KitConnectError(
    getStatusDescription(INTERNAL_SERVER_ERROR),
    ConnectCode.Internal,
    INTERNAL_SERVER_ERROR,
  );
}
