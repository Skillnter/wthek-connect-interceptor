import {
  Code,
  ConnectError,
  createClient,
  createRouterTransport,
} from "@connectrpc/connect";
import type { Client } from "@connectrpc/connect";
import {
  ForbiddenError,
  KitGeneralError,
  KitHttpError,
  KitHttpErrorConfig,
  NotFoundError,
  UnauthorizedError,
  problemDetailsFormatter,
} from "http-error-kit";
import {
  ConnectCode,
  CONNECT_CODE_TO_HTTP,
  CONNECT_NAME_TO_CODE,
  HTTP_TO_CONNECT_CODE,
  KitConnectError,
  KitConnectInterceptor,
  connectCodeToHttpStatus,
  fromConnectError,
  httpStatusToConnectCode,
} from "../src";
import type { IKitConnectInterceptorOptions } from "../src";
import { toKitConnectError } from "../src/utils";
import { TestService } from "./fixtures/test-service";

type Thrower = () => unknown;

function clientFor(
  thrower: Thrower,
  options?: IKitConnectInterceptorOptions,
  { afterFirst = true } = {},
): Client<typeof TestService> {
  const transport = createRouterTransport(
    ({ service }) =>
      service(TestService, {
        say: (req: { value: string }) => {
          if (req.value === "ok") return { value: "hello" };
          throw thrower();
        },
        async *stream(req: { value: string }) {
          if (afterFirst) yield { value: "first" };
          if (req.value === "ok") return;
          throw thrower();
        },
      }),
    { router: { interceptors: [KitConnectInterceptor(options)] } },
  );
  return createClient(TestService, transport);
}

async function unaryError(
  thrower: Thrower,
  options?: IKitConnectInterceptorOptions,
): Promise<ConnectError> {
  try {
    await clientFor(thrower, options).say({ value: "x" });
  } catch (error) {
    return ConnectError.from(error);
  }
  throw new Error("expected the call to fail");
}

async function streamError(
  thrower: Thrower,
  options?: IKitConnectInterceptorOptions,
  afterFirst = true,
): Promise<{ received: string[]; error: ConnectError }> {
  const received: string[] = [];
  try {
    for await (const msg of clientFor(thrower, options, {
      afterFirst,
    }).stream({ value: "x" })) {
      received.push(msg.value);
    }
  } catch (error) {
    return { received, error: ConnectError.from(error) };
  }
  throw new Error("expected the stream to fail");
}

describe("@wthek/connect-interceptor", () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    KitHttpErrorConfig.resetFormatter();
  });

  describe("status mapping", () => {
    it("maps Connect codes to HTTP as in the Connect protocol specification", () => {
      const expected: Record<string, number> = {
        canceled: 499,
        unknown: 500,
        invalid_argument: 400,
        deadline_exceeded: 504,
        not_found: 404,
        already_exists: 409,
        permission_denied: 403,
        resource_exhausted: 429,
        failed_precondition: 400,
        aborted: 409,
        out_of_range: 400,
        unimplemented: 501,
        internal: 500,
        unavailable: 503,
        data_loss: 500,
        unauthenticated: 401,
      };
      for (const [name, status] of Object.entries(expected)) {
        expect(connectCodeToHttpStatus(name)).toBe(status);
        expect(connectCodeToHttpStatus(CONNECT_NAME_TO_CODE[name])).toBe(
          status,
        );
      }
      expect(CONNECT_CODE_TO_HTTP[ConnectCode.FailedPrecondition]).toBe(400);
    });

    it("accepts code names in any case and answers 500 for anything unknown", () => {
      expect(connectCodeToHttpStatus("NOT_FOUND")).toBe(404);
      expect(connectCodeToHttpStatus("nonexistent_code")).toBe(500);
      expect(connectCodeToHttpStatus("constructor")).toBe(500);
      expect(connectCodeToHttpStatus("__proto__")).toBe(500);
      expect(connectCodeToHttpStatus(0)).toBe(500);
      expect(connectCodeToHttpStatus(999)).toBe(500);
    });

    it("maps HTTP statuses to Connect codes with 4xx and 5xx fallbacks", () => {
      expect(httpStatusToConnectCode(400)).toBe(ConnectCode.InvalidArgument);
      expect(httpStatusToConnectCode(401)).toBe(ConnectCode.Unauthenticated);
      expect(httpStatusToConnectCode(403)).toBe(ConnectCode.PermissionDenied);
      expect(httpStatusToConnectCode(404)).toBe(ConnectCode.NotFound);
      expect(httpStatusToConnectCode(410)).toBe(ConnectCode.NotFound);
      expect(httpStatusToConnectCode(412)).toBe(ConnectCode.FailedPrecondition);
      expect(httpStatusToConnectCode(413)).toBe(ConnectCode.ResourceExhausted);
      expect(httpStatusToConnectCode(418)).toBe(ConnectCode.InvalidArgument);
      expect(httpStatusToConnectCode(428)).toBe(ConnectCode.FailedPrecondition);
      expect(httpStatusToConnectCode(429)).toBe(ConnectCode.ResourceExhausted);
      expect(httpStatusToConnectCode(503)).toBe(ConnectCode.Unavailable);
      expect(httpStatusToConnectCode(599)).toBe(ConnectCode.Internal);
      expect(httpStatusToConnectCode(302)).toBe(ConnectCode.Internal);
      expect(HTTP_TO_CONNECT_CODE[404]).toBe(ConnectCode.NotFound);
    });

    it("uses the same numbers as @connectrpc/connect's Code", () => {
      for (const [name, value] of Object.entries(ConnectCode)) {
        if (typeof value === "number") {
          expect(Code[name as keyof typeof Code]).toBe(value);
        }
      }
    });
  });

  describe("KitConnectInterceptor on a Connect router", () => {
    it("sends a kit error's code and message to the client", async () => {
      const error = await unaryError(() => new NotFoundError("User missing"));
      expect(error.code).toBe(Code.NotFound);
      expect(error.rawMessage).toBe("User missing");
    });

    it("sends the kit error's headers as metadata", async () => {
      const error = await unaryError(() =>
        new UnauthorizedError("Sign in first").setHeaders({
          "WWW-Authenticate": "Bearer",
        }),
      );
      expect(error.code).toBe(Code.Unauthenticated);
      expect(error.metadata.get("www-authenticate")).toBe("Bearer");
    });

    it("uses the kit error's message with a Problem Details formatter", async () => {
      KitHttpErrorConfig.configureFormatter(problemDetailsFormatter);
      const error = await unaryError(() => new ForbiddenError("No access"));
      expect(error.code).toBe(Code.PermissionDenied);
      expect(error.rawMessage).toBe("No access");
    });

    it("falls back to the status phrase for an empty kit message", async () => {
      const error = await unaryError(() => new KitHttpError(500, ""));
      expect(error.code).toBe(Code.Internal);
      expect(error.rawMessage).toBe("Internal Server Error");
    });

    it('uses "Error" for an empty message on a status without a phrase', async () => {
      const error = await unaryError(() => new KitHttpError(599, ""));
      expect(error.code).toBe(Code.Internal);
      expect(error.rawMessage).toBe("Error");
    });

    it("keeps no body when a custom formatter returns a non-object", () => {
      KitHttpErrorConfig.configureFormatter(() => "plain text");
      const converted = toKitConnectError(new NotFoundError("Gone"), false);
      expect(converted).toBeInstanceOf(KitConnectError);
      expect((converted as KitConnectError).kitError).toBeUndefined();
      expect((converted as KitConnectError).rawMessage).toBe("Gone");
    });

    it("converts a KitGeneralError", async () => {
      const error = await unaryError(
        () => new KitGeneralError(409, "Already taken"),
      );
      expect(error.code).toBe(Code.AlreadyExists);
      expect(error.rawMessage).toBe("Already taken");
    });

    it("leaves unknown errors to Connect by default", async () => {
      const error = await unaryError(() => new Error("db password=hunter2"));
      expect(error.code).toBe(Code.Internal);
      expect(error.rawMessage).toBe("internal error");
    });

    it("masks unknown errors with handleUnknownErrors", async () => {
      const error = await unaryError(() => new Error("db password=hunter2"), {
        handleUnknownErrors: true,
      });
      expect(error.code).toBe(Code.Internal);
      expect(error.rawMessage).toBe("Internal Server Error");
    });

    it("keeps an exposed 4xx status and message with handleUnknownErrors", async () => {
      const exposed = await unaryError(
        () => Object.assign(new Error("nope"), { status: 403, expose: true }),
        { handleUnknownErrors: true },
      );
      expect(exposed.code).toBe(Code.PermissionDenied);
      expect(exposed.rawMessage).toBe("nope");

      const hidden = await unaryError(
        () => Object.assign(new Error("secret"), { statusCode: 404 }),
        { handleUnknownErrors: true },
      );
      expect(hidden.code).toBe(Code.NotFound);
      expect(hidden.rawMessage).toBe("Not Found");
    });

    it("passes a ConnectError through unchanged", async () => {
      const error = await unaryError(
        () =>
          new ConnectError("Try later", Code.Unavailable, {
            "Retry-After": "5",
          }),
        { handleUnknownErrors: true },
      );
      expect(error.code).toBe(Code.Unavailable);
      expect(error.rawMessage).toBe("Try later");
      expect(error.metadata.get("retry-after")).toBe("5");
    });

    it("lets successful calls and streams through", async () => {
      const client = clientFor(() => new Error("unused"));
      await expect(client.say({ value: "ok" })).resolves.toMatchObject({
        value: "hello",
      });
      const received: string[] = [];
      for await (const msg of client.stream({ value: "ok" })) {
        received.push(msg.value);
      }
      expect(received).toEqual(["first"]);
    });

    it("converts an error thrown while a server stream is sent", async () => {
      const { received, error } = await streamError(() =>
        new KitHttpError(429, "Slow down").setHeaders({
          "Retry-After": "30",
        }),
      );
      expect(received).toEqual(["first"]);
      expect(error.code).toBe(Code.ResourceExhausted);
      expect(error.rawMessage).toBe("Slow down");
      expect(error.metadata.get("retry-after")).toBe("30");
    });

    it("converts an error thrown before the first stream message", async () => {
      const { received, error } = await streamError(
        () => new NotFoundError("Nothing to stream"),
        undefined,
        false,
      );
      expect(received).toEqual([]);
      expect(error.code).toBe(Code.NotFound);
      expect(error.rawMessage).toBe("Nothing to stream");
    });

    it("logs with console.error or a custom logger", async () => {
      const thrown = new NotFoundError("User missing");
      await unaryError(() => thrown, { log: true });
      expect(consoleErrorSpy).toHaveBeenCalledWith(thrown);

      const logger = jest.fn();
      await streamError(() => thrown, { log: logger });
      expect(logger).toHaveBeenCalledWith(thrown);

      consoleErrorSpy.mockClear();
      await unaryError(() => thrown);
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });
  });

  describe("KitConnectError", () => {
    it("is a real ConnectError that keeps the HTTP status, body and cause", () => {
      const cause = new Error("original");
      const error = new KitConnectError(
        "Sign in first",
        ConnectCode.Unauthenticated,
        401,
        { statusCode: 401, message: "Sign in first" },
        { metadata: { "WWW-Authenticate": "Bearer" }, cause },
      );
      expect(error).toBeInstanceOf(ConnectError);
      expect(error).toBeInstanceOf(KitConnectError);
      expect(error.name).toBe("ConnectError");
      expect(error.code).toBe(Code.Unauthenticated);
      expect(error.rawMessage).toBe("Sign in first");
      expect(error.message).toBe("[unauthenticated] Sign in first");
      expect(error.httpStatus).toBe(401);
      expect(error.kitError).toEqual({
        statusCode: 401,
        message: "Sign in first",
      });
      expect(error.metadata.get("www-authenticate")).toBe("Bearer");
      expect(error.cause).toBe(cause);
      expect(ConnectError.from(error)).toBe(error);
    });

    it("works without a body or options", () => {
      const error = new KitConnectError("Gone", ConnectCode.NotFound, 404);
      expect(error.kitError).toBeUndefined();
      expect(error.cause).toBeUndefined();
    });
  });

  describe("fromConnectError", () => {
    it("converts a ConnectError using the specification's status", () => {
      const notFound = fromConnectError(
        new ConnectError("User missing", Code.NotFound),
      );
      expect(notFound).toBeInstanceOf(KitHttpError);
      expect(notFound?.statusCode).toBe(404);
      expect(notFound?.message).toBe("User missing");
      expect(notFound?.details).toEqual({ connectCode: Code.NotFound });

      expect(
        fromConnectError(new ConnectError("Not ready", Code.FailedPrecondition))
          ?.statusCode,
      ).toBe(400);
    });

    it("uses the status phrase when the message is empty", () => {
      expect(
        fromConnectError(new ConnectError("", Code.Unavailable))?.message,
      ).toBe("Service Unavailable");
    });

    it("converts a @grpc/grpc-js ServiceError", () => {
      const serviceError = Object.assign(
        new Error("5 NOT_FOUND: no such user"),
        { code: 5, details: "no such user", metadata: {} },
      );
      const kit = fromConnectError(serviceError);
      expect(kit?.statusCode).toBe(404);
      expect(kit?.message).toBe("no such user");
    });

    it("converts the Connect protocol's JSON error body", () => {
      const kit = fromConnectError({
        code: "permission_denied",
        message: "No access",
      });
      expect(kit?.statusCode).toBe(403);
      expect(kit?.message).toBe("No access");
      expect(kit?.details).toEqual({
        connectCode: ConnectCode.PermissionDenied,
      });
      expect(fromConnectError({ code: "unavailable" })?.message).toBe(
        "Service Unavailable",
      );
    });

    it("returns null for errors that are not Connect or gRPC errors", () => {
      const rejected: unknown[] = [
        null,
        undefined,
        "not_found",
        42,
        { code: 5, message: "numeric code on a plain object" },
        { code: "NOT_FOUND", message: "wrong case on the wire" },
        { code: "__proto__", message: "x" },
        { code: "not_found", message: 5 },
        { message: "no code" },
        Object.assign(new Error("pg"), { code: "23505" }),
        Object.assign(new Error("fs"), { code: "ENOENT" }),
        Object.assign(new Error("loose"), { code: "Internal" }),
        Object.assign(new Error("no details"), { code: 5, metadata: {} }),
        Object.assign(new Error("no metadata"), { code: 5, details: "x" }),
        Object.assign(new Error("unknown code"), {
          code: 99,
          details: "x",
          metadata: {},
        }),
        new ConnectError("ok is not an error", 0 as Code),
      ];
      for (const value of rejected) {
        expect(fromConnectError(value)).toBeNull();
      }
    });
  });
});
