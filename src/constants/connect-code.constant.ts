/**
 * Standard ConnectRPC / gRPC numeric status codes mapped to HTTP equivalents.
 *
 * @example
 * ```typescript
 * import { ConnectCode } from "@wthek/connect-interceptor";
 *
 * const code = ConnectCode.NotFound; // 5
 * ```
 */
export enum ConnectCode {
  /** The operation was cancelled, typically by the caller. */
  Canceled = 1,
  /** Unknown error. */
  Unknown = 2,
  /** The client specified an invalid argument. */
  InvalidArgument = 3,
  /** The deadline expired before the operation could complete. */
  DeadlineExceeded = 4,
  /** Some requested entity was not found. */
  NotFound = 5,
  /** The entity that a client attempted to create already exists. */
  AlreadyExists = 6,
  /** The caller does not have permission to execute the specified operation. */
  PermissionDenied = 7,
  /** Some resource has been exhausted (e.g., per-user quota or rate limit). */
  ResourceExhausted = 8,
  /** The operation was rejected because the system is not in a required state. */
  FailedPrecondition = 9,
  /** The operation was aborted, typically due to a concurrency issue. */
  Aborted = 10,
  /** The operation was attempted past the valid range. */
  OutOfRange = 11,
  /** The operation is not implemented or is not supported/enabled. */
  Unimplemented = 12,
  /** Internal errors. */
  Internal = 13,
  /** The service is currently unavailable. */
  Unavailable = 14,
  /** Unrecoverable data loss or corruption. */
  DataLoss = 15,
  /** The request does not have valid authentication credentials. */
  Unauthenticated = 16,
}

