# Official @wthek Extension – ConnectRPC Interceptor for `http-error-kit`

**Seamless ConnectRPC & gRPC Error Handling with @wthek**

_Built for applications powered by [http-error-kit][http-error-kit], this interceptor turns `http-error-kit` errors into real `ConnectError`s, and failed Connect or gRPC calls back into `KitHttpError`s._

> 💡 What the HEK?! Need a hassle-free way to map `http-error-kit` errors to ConnectRPC / gRPC status codes? `@wthek/connect-interceptor` has got you covered!

<!-- Package, Size & License -->

[![npm version](https://img.shields.io/npm/v/%40wthek%2Fconnect-interceptor?color=brightgreen)](https://www.npmjs.com/package/@wthek/connect-interceptor)
![npm](https://img.shields.io/npm/dy/%40wthek%2Fconnect-interceptor)
[![Bundle Size](https://img.shields.io/bundlejs/size/@wthek/connect-interceptor)](https://bundlejs.com/?q=@wthek/connect-interceptor)
[![Dependencies](https://img.shields.io/badge/dependencies-1-brightgreen.svg)](https://www.npmjs.com/package/@wthek/connect-interceptor)
[![GitHub license](https://img.shields.io/github/license/Skillnter/wthek-connect-interceptor?color=brightgreen)](LICENSE)<!-- Package, Size & License --><!-- CI, Quality & Security -->
![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/Skillnter/wthek-connect-interceptor/main.yml)
[![Codacy Badge](https://app.codacy.com/project/badge/Coverage/e62afad0b8c5436a898fcbe6fbc57467)](https://app.codacy.com/gh/Skillnter/wthek-connect-interceptor/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_coverage)
[![Codacy Badge](https://app.codacy.com/project/badge/Grade/e62afad0b8c5436a898fcbe6fbc57467)](https://app.codacy.com/gh/Skillnter/wthek-connect-interceptor/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_grade)
[![Socket Badge](https://socket.dev/api/badge/npm/package/@wthek/connect-interceptor/)](https://socket.dev/npm/package/@wthek/connect-interceptor/overview/)
[![Known Vulnerabilities](https://snyk.io/test/npm/@wthek/connect-interceptor/badge.svg)](https://snyk.io/test/npm/@wthek/connect-interceptor)
[![GitHub Issues](https://img.shields.io/github/issues/Skillnter/wthek-connect-interceptor)](https://github.com/Skillnter/wthek-connect-interceptor/issues)<!-- CI, Quality & Security -->
---

<!-- Runtimes & Compatibility -->

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-000000?logo=bun&logoColor=white)
![Deno](https://img.shields.io/badge/Deno-000000?logo=deno&logoColor=white)
![Node Agnostic](https://img.shields.io/badge/Runtime-Node--Agnostic-22c55e)<!-- Runtimes & Compatibility --><!-- Specs, Types & Docs -->
![NPM Type Definitions](https://img.shields.io/npm/types/%40wthek%2Fconnect-interceptor)
![RFC 9457](https://img.shields.io/badge/RFC%209457-Problem%20Details-6366f1)
[![Docs](https://img.shields.io/badge/Docs-wthek.dev-0ea5e9)](https://skillnter.github.io/wthek-dev/)<!-- Specs, Types & Docs --><!-- Sponsorship & Funding -->
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-121013?logo=github&logoColor=white)](https://skillnter.github.io/wthek-connect-interceptor/)
[![Github Sponsors](https://img.shields.io/badge/GitHub%20Sponsors-30363D?&logo=GitHub-Sponsors&logoColor=EA4AAA)](https://github.com/sponsors/Skillnter)
[![Open Collective](https://img.shields.io/badge/Open%20Collective-3385FF?logo=open-collective&logoColor=white)](https://opencollective.com/skillnter)
[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?&logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/skillnter)
[![Patreon](https://img.shields.io/badge/Patreon-F96854?logo=patreon&logoColor=white)](https://www.patreon.com/skillnter)
[![PayPal](https://img.shields.io/badge/PayPal-003087?logo=paypal&logoColor=fff)](https://www.paypal.me/skillnte)<!-- Sponsorship & Funding -->

## Features

- **Official `http-error-kit` Extension** – The recommended ConnectRPC error interceptor for `http-error-kit`.
- **Real `ConnectError`s** – Kit errors thrown in your handlers reach the client with the right Connect code and your message, not `Internal` "internal error".
- **Headers as metadata** – Headers set on a kit error (`WWW-Authenticate`, `Retry-After`) are sent as Connect metadata.
- **Server streams too** – Errors thrown while a stream is being sent are converted as well.
- **Unknown errors masked** – With `handleUnknownErrors`, other errors become `Internal` "Internal Server Error"; without it, Connect's own masking applies.
- **`fromConnectError`** – Turns a failed Connect or gRPC call into a `KitHttpError` to throw from your HTTP routes.
- **Spec mapping** – Connect codes map to HTTP statuses as in the [Connect protocol specification](https://connectrpc.com/docs/protocol/#error-codes).

## Table of Content

- [Installation](#installation)
- [Usage](#usage)
- [Options](#options)
- [Status Mapping](#status-mapping)
- [Migrating from 1.x](#migrating-from-1x)
- [AI Agent Integration](#ai-agent-integration)
- [Explore More WTHek Extensions](#explore-more-wthek-extensions)
- [People](#people)
- [Donations](#donations)
- [License](#license)

## Installation

```console
npm install @wthek/connect-interceptor http-error-kit @connectrpc/connect
```

> **Peer dependencies:** install `http-error-kit` 2.x and `@connectrpc/connect` 2.x next to this package, as above. Your app and this package then share one copy of each, so the kit's formatter configuration and Connect's `ConnectError` are the same everywhere.

## Usage

### 1. Server Interceptor (`KitConnectInterceptor`)

Add the interceptor to your router or adapter options, then throw `http-error-kit` errors in your handlers:

```typescript
import { connectNodeAdapter } from "@connectrpc/connect-node";
import { NotFoundError } from "http-error-kit";
import { KitConnectInterceptor } from "@wthek/connect-interceptor";
import { UserService } from "./gen/user_pb";

const handler = connectNodeAdapter({
  routes: (router) =>
    router.service(UserService, {
      async getUser(req) {
        const user = await db.findUser(req.id);
        if (!user) throw new NotFoundError("User not found");
        return user;
      },
    }),
  interceptors: [KitConnectInterceptor({ log: true })],
});
```

The client receives `Code.NotFound` with the message "User not found". The same works with `@connectrpc/connect-fastify`, `connect-express`, `connect-next` and `createRouterTransport`.

A `ConnectError` you throw yourself is passed on unchanged.

### 2. Convert a failed call into a `KitHttpError` (`fromConnectError`)

When your HTTP API calls a Connect or gRPC service:

```typescript
import { fromConnectError } from "@wthek/connect-interceptor";

app.get("/users/:id", async (req, res) => {
  try {
    res.json(await userClient.getUser({ id: req.params.id }));
  } catch (err) {
    throw fromConnectError(err) ?? err;
  }
});
```

`fromConnectError` recognises a `ConnectError`, a `@grpc/grpc-js` `ServiceError` (numeric `code`, `details` and `metadata`), and the Connect protocol's JSON error body (`{ "code": "not_found", "message": "..." }`). Anything else returns `null`, so other errors are handled as usual. `details.connectCode` keeps the numeric code, and an empty message becomes the status phrase.

### 3. `KitConnectError`

The interceptor throws a `KitConnectError`, a subclass of `ConnectError`. On the server it also keeps `httpStatus`, `kitError` (the body your formatter produced) and `cause` (the original error) for logging. Those are not sent to the client.

## Options

| Option                | Type                                    | Default | Description                                                                                                                                                                                                |
| :-------------------- | :-------------------------------------- | :------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `log`                 | `boolean \| ((error: unknown) => void)` | `false` | When `true`, logs via `console.error`. When a function, receives the thrown error.                                                                                                                         |
| `handleUnknownErrors` | `boolean`                               | `false` | When `true`, errors that are not kit errors are converted too: a `4xx` `status` or `statusCode` is kept (with its message when `expose` is set), anything else becomes `Internal` "Internal Server Error". |

## Status Mapping

Kit error to Connect code (`KitConnectInterceptor`, `httpStatusToConnectCode`):

| HTTP status               | Connect code          |
| :------------------------ | :-------------------- |
| `400`, `422`, other `4xx` | `invalid_argument`    |
| `401`                     | `unauthenticated`     |
| `403`                     | `permission_denied`   |
| `404`, `410`              | `not_found`           |
| `408`, `504`              | `deadline_exceeded`   |
| `409`                     | `already_exists`      |
| `412`, `428`              | `failed_precondition` |
| `413`, `429`              | `resource_exhausted`  |
| `499`                     | `canceled`            |
| `501`                     | `unimplemented`       |
| `502`, `503`              | `unavailable`         |
| `500`, anything else      | `internal`            |

Connect code to HTTP status (`fromConnectError`, `connectCodeToHttpStatus`), as in the Connect protocol specification:

| Connect code                                              | HTTP status |
| :-------------------------------------------------------- | :---------- |
| `invalid_argument`, `failed_precondition`, `out_of_range` | `400`       |
| `unauthenticated`                                         | `401`       |
| `permission_denied`                                       | `403`       |
| `not_found`                                               | `404`       |
| `already_exists`, `aborted`                               | `409`       |
| `resource_exhausted`                                      | `429`       |
| `canceled`                                                | `499`       |
| `unimplemented`                                           | `501`       |
| `unavailable`                                             | `503`       |
| `deadline_exceeded`                                       | `504`       |
| `unknown`, `internal`, `data_loss`                        | `500`       |

## Migrating from 1.x

- **The interceptor now works.** 1.x threw an object Connect did not recognise as a `ConnectError`, so every kit error reached the client as `Internal` "internal error". 2.0 throws a real `ConnectError` with the mapped code and message.
- **`@connectrpc/connect` 2.x is a peer dependency.** Install it next to this package (your server already has it).
- **`KitConnectError` extends `ConnectError`.** Its `message` now has Connect's prefix (`[not_found] User missing`); the plain text is on `rawMessage`, as before. An optional fifth argument takes `{ metadata, cause }`.
- **Headers are sent:** headers set with `setHeaders()` on a kit error are sent as Connect metadata.
- **Server streams:** errors thrown while a stream is being sent are converted too (1.x missed them).
- **`failed_precondition` maps to `400`** in `fromConnectError` and `connectCodeToHttpStatus`, as in the Connect specification (1.x: `412`). New HTTP to Connect mappings: `410` to `not_found`, `413` to `resource_exhausted`, `428` to `failed_precondition`.
- **`fromConnectError` is stricter.** 1.x accepted any object with a numeric `code` and a `message`, or a code name in any case, so unrelated errors such as `{ code: 5, message }` became `404`. 2.0 accepts only a `ConnectError`, a `@grpc/grpc-js` `ServiceError`, or the Connect JSON error body, and returns `null` for the rest. `details.connectCode` is always the numeric code.
- **`handleUnknownErrors`:** an error with a `4xx` `status` keeps its status, and its message when marked `expose`. 1.x turned every one into `Internal`.
- **Requires `http-error-kit` 2.x.**

## AI Agent Integration

```markdown
### ConnectRPC Error Handling Rule

- Register `KitConnectInterceptor()` from `@wthek/connect-interceptor` in the ConnectRPC router or adapter `interceptors`.
- Throw `http-error-kit` errors directly inside RPC handlers; do not build `ConnectError`s by hand for them.
- In HTTP routes that call a Connect or gRPC service, `throw fromConnectError(err) ?? err`.
```

## Explore More WTHek Extensions

**Check out the documentation hub & official extensions**: [WTHek Docs](https://skillnter.github.io/wthek-dev/) | [Official Extensions List](https://github.com/Skillnter/http-error-kit/wiki/Official-Extensions-List)

## People

The original author of the project is [Himanshu Bansal][skillnter]

## Sponsorship & Support

`@wthek/connect-interceptor` is free and open source. If it saves you time, here is how you can support its development.

### For companies

- **Sponsor the project:** [GitHub Sponsors](https://github.com/sponsors/Skillnter). Company sponsors get their logo in this README.
- **Enterprise support:** available as part of the [Tidelift Subscription](https://tidelift.com/funding/github/npm/@wthek/connect-interceptor). Tidelift gives you commercial support and maintenance for the open-source dependencies you use, and pays the maintainers of the exact packages you depend on.

### For individuals

- [GitHub Sponsors](https://github.com/sponsors/Skillnter)
- [Buy Me A Coffee](https://www.buymeacoffee.com/skillnter)
- [PayPal](https://www.paypal.me/skillnte)
- [Patreon](https://www.patreon.com/skillnter)
- [Open Collective](https://opencollective.com/skillnter)

You can also use the following:

![BTC: bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf](https://img.shields.io/badge/BTC-bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf-brightgreen)

![ETH: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/ETH-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

![BNB: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/BNB-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

## License

`@wthek/connect-interceptor` project is open-sourced software licensed under the [MIT license](LICENSE) by [Himanshu Bansal][skillnter].

[skillnter]: https://github.com/Skillnter/
[http-error-kit]: https://www.npmjs.com/package/http-error-kit
