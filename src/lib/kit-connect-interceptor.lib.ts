import type { Interceptor } from "@connectrpc/connect";
import type { IKitConnectInterceptorOptions } from "../interfaces";
import {
  convertStreamErrors,
  logConnectError,
  toKitConnectError,
} from "../utils";

/**
 * ConnectRPC interceptor that turns `http-error-kit` errors into `ConnectError`s, so the
 * client receives the right code, message and metadata instead of `Internal`.
 *
 * Errors thrown while a server stream is being sent are converted too.
 * A `ConnectError` you throw yourself is passed on unchanged.
 *
 * @param {IKitConnectInterceptorOptions} [options] Optional interceptor configuration.
 * @returns {Interceptor} Interceptor for `ConnectRouter` options or a transport.
 *
 * @example
 * ```typescript
 * import { connectNodeAdapter } from "@connectrpc/connect-node";
 * import { KitConnectInterceptor } from "@wthek/connect-interceptor";
 *
 * const handler = connectNodeAdapter({
 *   routes,
 *   interceptors: [KitConnectInterceptor({ log: true })],
 * });
 * ```
 */
export function KitConnectInterceptor(
  options?: IKitConnectInterceptorOptions,
): Interceptor {
  const { log = false, handleUnknownErrors = false } = options ?? {};
  const convert = (error: unknown): unknown => {
    logConnectError(error, log);
    return toKitConnectError(error, handleUnknownErrors);
  };

  return (next) => async (req) => {
    try {
      const res = await next(req);
      if (res.stream) {
        return { ...res, message: convertStreamErrors(res.message, convert) };
      }
      return res;
    } catch (error) {
      throw convert(error);
    }
  };
}
