import type { IKitConnectInterceptorOptions } from "../interfaces";
import { logConnectError, toKitConnectError } from "../utils";

/**
 * ConnectRPC server interceptor that catches `KitHttpError` / `KitGeneralError`
 * instances and maps them to `KitConnectError` with the appropriate `ConnectCode`.
 *
 * @param {IKitConnectInterceptorOptions} [options] Optional interceptor configuration.
 * @returns {Function} ConnectRPC-compatible unary/stream interceptor.
 *
 * @example
 * ```typescript
 * import { KitConnectInterceptor } from "@wthek/connect-interceptor";
 *
 * const interceptors = [
 *   KitConnectInterceptor({ log: true, handleUnknownErrors: true }),
 * ];
 * ```
 */
export function KitConnectInterceptor(
  options?: IKitConnectInterceptorOptions,
): <TReq, TRes>(
  // eslint-disable-next-line no-unused-vars
  next: (req: TReq) => Promise<TRes>,
) => (req: TReq) => Promise<TRes> {
  const { log = false, handleUnknownErrors = false } = options ?? {};

  return (next) => async (req) => {
    try {
      return await next(req);
    } catch (error) {
      logConnectError(error, log);
      throw toKitConnectError(error, handleUnknownErrors);
    }
  };
}
