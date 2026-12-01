import {
  KitHttpError,
  KitGeneralError,
  KitHttpErrorConfig,
  problemDetailsFormatter,
} from "http-error-kit";
import {
  ConnectCode,
  CONNECT_NAME_TO_CODE,
  CONNECT_CODE_TO_HTTP,
  HTTP_TO_CONNECT_CODE,
  KitConnectError,
  KitConnectInterceptor,
  httpStatusToConnectCode,
  connectCodeToHttpStatus,
  fromConnectError,
} from "../src";
import { extractKitErrorMeta } from "../src/utils";

describe("@wthek/connect-interceptor", () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    KitHttpErrorConfig.configureFormatter(null as any);
  });

  it("maps HTTP status codes to ConnectCode and back including fallbacks", () => {
    expect(httpStatusToConnectCode(400)).toBe(ConnectCode.InvalidArgument);
    expect(httpStatusToConnectCode(401)).toBe(ConnectCode.Unauthenticated);
    expect(httpStatusToConnectCode(403)).toBe(ConnectCode.PermissionDenied);
    expect(httpStatusToConnectCode(404)).toBe(ConnectCode.NotFound);
    expect(httpStatusToConnectCode(418)).toBe(ConnectCode.InvalidArgument);
    expect(httpStatusToConnectCode(429)).toBe(ConnectCode.ResourceExhausted);
    expect(httpStatusToConnectCode(503)).toBe(ConnectCode.Unavailable);
    expect(httpStatusToConnectCode(599)).toBe(ConnectCode.Internal);

    expect(connectCodeToHttpStatus(ConnectCode.NotFound)).toBe(404);
    expect(connectCodeToHttpStatus("invalid_argument")).toBe(400);
    expect(connectCodeToHttpStatus("unauthenticated")).toBe(401);
    expect(connectCodeToHttpStatus(999)).toBe(500);
    expect(connectCodeToHttpStatus("nonexistent_code")).toBe(500);
    expect(CONNECT_NAME_TO_CODE.not_found).toBe(ConnectCode.NotFound);
    expect(CONNECT_CODE_TO_HTTP[ConnectCode.NotFound]).toBe(404);
    expect(HTTP_TO_CONNECT_CODE[404]).toBe(ConnectCode.NotFound);
    expect(typeof extractKitErrorMeta).toBe("function");
  });

  it("converts Connect errors to KitHttpError via fromConnectError", () => {
    const err = fromConnectError({
      code: ConnectCode.NotFound,
      message: "Record missing",
    });
    expect(err?.statusCode).toBe(404);
    expect(err?.message).toBe("Record missing");

    const strErr = fromConnectError({
      code: "permission_denied",
      message: "[permission_denied] Forbidden",
      rawMessage: "Forbidden",
    });
    expect(strErr?.statusCode).toBe(403);
    expect(strErr?.message).toBe("Forbidden");

    expect(fromConnectError(null)).toBeNull();
    expect(fromConnectError(new Error("plain"))).toBeNull();
    expect(fromConnectError({ code: 3, message: 123 })).toBeNull();
    expect(fromConnectError({ code: true, message: "bad" })).toBeNull();
    expect(fromConnectError({ code: 999, message: "unknown" })).toBeNull();
    expect(fromConnectError({ code: "bad_code", message: "unknown" })).toBeNull();
  });

  it("passes through successful interceptor calls", async () => {
    const interceptor = KitConnectInterceptor();
    const call = interceptor(async (req: { id: string }) => ({ ok: req.id }));
    await expect(call({ id: "1" })).resolves.toEqual({ ok: "1" });
  });

  it("intercepts KitHttpError and throws KitConnectError", async () => {
    const interceptor = KitConnectInterceptor();
    const call = interceptor(async () => {
      throw new KitHttpError(404, "Entity not found");
    });

    await expect(call({})).rejects.toMatchObject({
      code: ConnectCode.NotFound,
      httpStatus: 404,
      message: "Entity not found",
    });
  });

  it("intercepts KitGeneralError and handles Problem Details and missing getInputs/toJSON", async () => {
    const interceptor = KitConnectInterceptor();
    const call = interceptor(async () => {
      throw new KitGeneralError(409, "Conflict");
    });
    await expect(call({})).rejects.toBeInstanceOf(KitConnectError);

    KitHttpErrorConfig.configureFormatter(problemDetailsFormatter);
    const pdCall = interceptor(async () => {
      throw new KitHttpError(400, "");
    });
    await expect(pdCall({})).rejects.toBeInstanceOf(KitConnectError);

    const fallbackErr = new KitGeneralError(500, "Fallback msg");
    (fallbackErr as any).getInputs = () => undefined;
    (fallbackErr as any).toJSON = undefined;
    const fallbackCall = interceptor(async () => {
      throw fallbackErr;
    });
    await expect(fallbackCall({})).rejects.toMatchObject({
      code: ConnectCode.Internal,
      httpStatus: 500,
      message: "Fallback msg",
    });
  });

  it("masks unknown errors when handleUnknownErrors is true and logs (fn & boolean)", async () => {
    const logSpy = jest.fn();
    const interceptor = KitConnectInterceptor({
      log: logSpy,
      handleUnknownErrors: true,
    });
    const call = interceptor(async () => {
      throw new Error("Sensitive internal error");
    });

    await expect(call({})).rejects.toMatchObject({
      code: ConnectCode.Internal,
      httpStatus: 500,
    });
    expect(logSpy).toHaveBeenCalledTimes(1);

    const boolInterceptor = KitConnectInterceptor({
      log: true,
      handleUnknownErrors: true,
    });
    await expect(
      boolInterceptor(async () => {
        throw new Error("Logged error");
      })({}),
    ).rejects.toBeInstanceOf(KitConnectError);
    expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
  });

  it("rethrows unknown errors when handleUnknownErrors is false", async () => {
    const interceptor = KitConnectInterceptor();
    const call = interceptor(async () => {
      throw new Error("Raw error");
    });

    await expect(call({})).rejects.toThrow("Raw error");
  });
});
