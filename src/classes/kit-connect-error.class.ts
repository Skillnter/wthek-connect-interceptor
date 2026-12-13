import { ConnectError } from "@connectrpc/connect";
import type { ConnectCode } from "../constants";
import type { IKitConnectErrorOptions } from "../interfaces";

/**
 * The `ConnectError` thrown by `KitConnectInterceptor` for an `http-error-kit` error.
 *
 * It is a real `ConnectError` from `@connectrpc/connect`, so Connect sends its code,
 * message and metadata to the client. It also keeps the original HTTP status and the
 * serialized kit body for logging on the server; those two are not sent.
 *
 * @example
 * ```typescript
 * import { KitConnectError, ConnectCode } from "@wthek/connect-interceptor";
 *
 * throw new KitConnectError("User not found", ConnectCode.NotFound, 404);
 * ```
 */
export class KitConnectError extends ConnectError {
  /** HTTP status of the original error. */
  public readonly httpStatus: number;
  /** Serialized `http-error-kit` body (your formatter's shape). Not sent to the client. */
  public readonly kitError?: Record<string, unknown>;

  /**
   * Creates a new `KitConnectError`.
   *
   * @param {string} message Message sent to the client.
   * @param {ConnectCode} code Connect / gRPC status code.
   * @param {number} httpStatus HTTP status of the original error.
   * @param {Record<string, unknown>} [kitError] Serialized `http-error-kit` body.
   * @param {IKitConnectErrorOptions} [options] Metadata (sent as response headers or trailers) and cause.
   */
  constructor(
    message: string,
    code: ConnectCode,
    httpStatus: number,
    kitError?: Record<string, unknown>,
    options?: IKitConnectErrorOptions,
  ) {
    super(
      message,
      code as unknown as ConstructorParameters<typeof ConnectError>[1],
      options?.metadata,
      undefined,
      options?.cause,
    );
    this.httpStatus = httpStatus;
    this.kitError = kitError;
  }
}
