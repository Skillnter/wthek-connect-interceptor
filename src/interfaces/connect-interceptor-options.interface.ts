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
   * If `true`, converts unknown non-Kit errors into `ConnectCode.Internal` (`KitConnectError`).
   *
   * @default false
   */
  handleUnknownErrors?: boolean;
}

