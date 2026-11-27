import { ConnectCode } from "../constants";

/**
 * Connect-compatible error class thrown by `KitConnectInterceptor` when a `KitHttpError`
 * or `KitGeneralError` is caught.
 *
 * @example
 * ```typescript
 * import { KitConnectError, ConnectCode } from "@wthek/connect-interceptor";
 *
 * throw new KitConnectError("User not found", ConnectCode.NotFound, 404);
 * ```
 */
export class KitConnectError extends Error {
  /** Numeric ConnectRPC / gRPC status code. */
  public readonly code: ConnectCode;
  /** Unprefixed error message matching `@connectrpc/connect`'s `ConnectError.rawMessage`. */
  public readonly rawMessage: string;
  /** Original HTTP status code from `http-error-kit`. */
  public readonly httpStatus: number;
  /** Serialized `http-error-kit` JSON / RFC 9457 Problem Details payload. */
  public readonly kitError?: Record<string, unknown>;

  /**
   * Creates a new `KitConnectError` instance.
   *
   * @param {string} message Human-readable error message.
   * @param {ConnectCode} code ConnectRPC / gRPC status code.
   * @param {number} httpStatus HTTP status code.
   * @param {Record<string, unknown>} [kitError] Optional serialized `http-error-kit` payload.
   */
  constructor(
    message: string,
    code: ConnectCode,
    httpStatus: number,
    kitError?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "ConnectError";
    this.code = code;
    this.rawMessage = message;
    this.httpStatus = httpStatus;
    this.kitError = kitError;
  }
}

