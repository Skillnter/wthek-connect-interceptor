/**
 * Configuration options for `KitConnectInterceptor`.
 *
 * @example
 * ```typescript
 * import type { IKitConnectInterceptorOptions } from "@wthek/connect-interceptor";
 *
 * const options: IKitConnectInterceptorOptions = {
 *   log: true,
 *   handleUnknownErrors: true,
 * };
 * ```
 */
export interface IKitConnectInterceptorOptions {
  /**
   * Optional logger callback or boolean flag.
   * When `true`, logs via `console.error`.
   *
   * @default false
   */
  // eslint-disable-next-line no-unused-vars
  log?: boolean | ((error: unknown) => void);

  /**
   * If `true`, errors that are not `http-error-kit` errors are converted too: one with a
   * `4xx` `status` or `statusCode` keeps that status (and its message when `expose` is
   * set); anything else becomes `Internal` with the message "Internal Server Error".
   * If `false`, they are left to Connect, which sends `Internal` "internal error".
   *
   * @default false
   */
  handleUnknownErrors?: boolean;
}
