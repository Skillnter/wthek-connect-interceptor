/**
 * Optional settings for a `KitConnectError`.
 *
 * @example
 * ```typescript
 * new KitConnectError("Sign in first", ConnectCode.Unauthenticated, 401, undefined, {
 *   metadata: { "WWW-Authenticate": "Bearer" },
 * });
 * ```
 */
export interface IKitConnectErrorOptions {
  /** Metadata sent with the error (response headers, or trailers on streams). */
  metadata?: HeadersInit;
  /** The original error. Kept on the server, never sent. */
  cause?: unknown;
}
