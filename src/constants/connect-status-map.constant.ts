import { ConnectCode } from "./connect-code.constant";

/**
 * Mapping from lowercase ConnectRPC string error code names to numeric `ConnectCode` values.
 *
 * @example
 * ```typescript
 * import { CONNECT_NAME_TO_CODE } from "@wthek/connect-interceptor";
 *
 * const code = CONNECT_NAME_TO_CODE["not_found"]; // ConnectCode.NotFound (5)
 * ```
 */
export const CONNECT_NAME_TO_CODE: Record<string, ConnectCode> = {
  canceled: ConnectCode.Canceled,
  unknown: ConnectCode.Unknown,
  invalid_argument: ConnectCode.InvalidArgument,
  deadline_exceeded: ConnectCode.DeadlineExceeded,
  not_found: ConnectCode.NotFound,
  already_exists: ConnectCode.AlreadyExists,
  permission_denied: ConnectCode.PermissionDenied,
  resource_exhausted: ConnectCode.ResourceExhausted,
  failed_precondition: ConnectCode.FailedPrecondition,
  aborted: ConnectCode.Aborted,
  out_of_range: ConnectCode.OutOfRange,
  unimplemented: ConnectCode.Unimplemented,
  internal: ConnectCode.Internal,
  unavailable: ConnectCode.Unavailable,
  data_loss: ConnectCode.DataLoss,
  unauthenticated: ConnectCode.Unauthenticated,
};

/**
 * Mapping from numeric `ConnectCode` values to HTTP status codes, as in the Connect
 * protocol specification (`failed_precondition` is `400`, `canceled` is `499`).
 *
 * @example
 * ```typescript
 * import { CONNECT_CODE_TO_HTTP, ConnectCode } from "@wthek/connect-interceptor";
 *
 * const status = CONNECT_CODE_TO_HTTP[ConnectCode.NotFound]; // 404
 * ```
 */
export const CONNECT_CODE_TO_HTTP: Record<number, number> = {
  [ConnectCode.Canceled]: 499,
  [ConnectCode.Unknown]: 500,
  [ConnectCode.InvalidArgument]: 400,
  [ConnectCode.DeadlineExceeded]: 504,
  [ConnectCode.NotFound]: 404,
  [ConnectCode.AlreadyExists]: 409,
  [ConnectCode.PermissionDenied]: 403,
  [ConnectCode.ResourceExhausted]: 429,
  [ConnectCode.FailedPrecondition]: 400,
  [ConnectCode.Aborted]: 409,
  [ConnectCode.OutOfRange]: 400,
  [ConnectCode.Unimplemented]: 501,
  [ConnectCode.Internal]: 500,
  [ConnectCode.Unavailable]: 503,
  [ConnectCode.DataLoss]: 500,
  [ConnectCode.Unauthenticated]: 401,
};

/**
 * Mapping from HTTP status codes to numeric `ConnectCode` values.
 *
 * @example
 * ```typescript
 * import { HTTP_TO_CONNECT_CODE } from "@wthek/connect-interceptor";
 *
 * const code = HTTP_TO_CONNECT_CODE[404]; // ConnectCode.NotFound (5)
 * ```
 */
export const HTTP_TO_CONNECT_CODE: Record<number, ConnectCode> = {
  400: ConnectCode.InvalidArgument,
  401: ConnectCode.Unauthenticated,
  403: ConnectCode.PermissionDenied,
  404: ConnectCode.NotFound,
  408: ConnectCode.DeadlineExceeded,
  409: ConnectCode.AlreadyExists,
  410: ConnectCode.NotFound,
  412: ConnectCode.FailedPrecondition,
  413: ConnectCode.ResourceExhausted,
  422: ConnectCode.InvalidArgument,
  428: ConnectCode.FailedPrecondition,
  429: ConnectCode.ResourceExhausted,
  499: ConnectCode.Canceled,
  500: ConnectCode.Internal,
  501: ConnectCode.Unimplemented,
  502: ConnectCode.Unavailable,
  503: ConnectCode.Unavailable,
  504: ConnectCode.DeadlineExceeded,
};
