# Official @wthek Extension – ConnectRPC Interceptor for `http-error-kit`

**Seamless ConnectRPC & gRPC Error Handling with @wthek**

_Built for applications powered by [http-error-kit][http-error-kit], this interceptor translates between `KitHttpError` instances and ConnectRPC / gRPC status codes._

> 💡 What the HEK?! Need a hassle-free way to map `http-error-kit` errors to ConnectRPC / gRPC status codes? `@wthek/connect-interceptor` has got you covered!

<!-- Package, Size & License -->
[![npm version](https://img.shields.io/npm/v/%40wthek%2Fconnect-interceptor?color=brightgreen)](https://www.npmjs.com/package/@wthek/connect-interceptor)
![npm](https://img.shields.io/npm/dy/%40wthek%2Fconnect-interceptor)
[![Bundle Size](https://img.shields.io/bundlejs/size/@wthek/connect-interceptor)](https://bundlejs.com/?q=@wthek/connect-interceptor)
[![Dependencies](https://img.shields.io/badge/dependencies-2-brightgreen.svg)](https://www.npmjs.com/package/@wthek/connect-interceptor)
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

- **Official `http-error-kit` Extension** – The recommended ConnectRPC / gRPC error interceptor for `http-error-kit`.
- **Bidirectional Code Mapping** – Maps HTTP status codes to `ConnectCode` (`httpStatusToConnectCode`) and numeric/string Connect codes back to HTTP (`connectCodeToHttpStatus`).
- **Clean `rawMessage` Extraction** – `fromConnectError` extracts `ConnectError.rawMessage` without `[not_found]` prefixes.
- **`handleUnknownErrors` Option** – Optionally converts unexpected errors into `ConnectCode.Internal` (`500`).

## Table of Content

- [Installation](#installation)
- [Usage](#usage)
- [Options](#options)
- [AI Agent Integration](#ai-agent-integration)
- [Explore More WTHek Extensions](#explore-more-wthek-extensions)
- [People](#people)
- [Donations](#donations)
- [License](#license)

## Installation

```console
npm install @wthek/connect-interceptor
```

## Usage

### 1. Server Interceptor (`KitConnectInterceptor`)

```typescript
import { KitConnectInterceptor } from "@wthek/connect-interceptor";

const interceptors = [
  KitConnectInterceptor({
    log: true,
    handleUnknownErrors: true,
  }),
];
```

### 2. Convert `ConnectError` to `KitHttpError` (`fromConnectError`)

```typescript
import { fromConnectError } from "@wthek/connect-interceptor";

const kitError = fromConnectError(connectError);
```

## Options

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `log` | `boolean \| ((error: unknown) => void)` | `false` | When `true`, logs via `console.error`. When a function, receives the thrown error. |
| `handleUnknownErrors` | `boolean` | `false` | When `true`, non-Kit errors throw `KitConnectError` with `ConnectCode.Internal`. |

## AI Agent Integration

```markdown
### ConnectRPC Error Handling Rule
- Register `KitConnectInterceptor({ handleUnknownErrors: true })` from `@wthek/connect-interceptor` in ConnectRPC server interceptors.
- Throw `http-error-kit` errors directly inside RPC handlers.
```

## Explore More WTHek Extensions

**Check out the documentation hub & official extensions**: [WTHek Docs](https://skillnter.github.io/wthek-dev/) | [Official Extensions List](https://github.com/Skillnter/http-error-kit/wiki/Official-Extensions-List)

## People

The original author of the project is [Himanshu Bansal][skillnter]

## Donations

**This is all voluntary work**, so if you want to support my efforts you can

- [Buy Me A Coffee](https://www.buymeacoffee.com/skillnter)
- [Paypal](https://www.paypal.me/skillnte)
- [GitHub Sponsor](https://github.com/sponsors/Skillnter)
- [Patreon](https://www.patreon.com/skillnter)
- [Open Collective](https://opencollective.com/skillnter)

You can also use the following:

![BNB: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/BNB-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

![BTC: bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf](https://img.shields.io/badge/BTC-bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf-brightgreen)

![ETH: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/ETH-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

## License

`@wthek/connect-interceptor` project is open-sourced software licensed under the [MIT license](LICENSE) by [Himanshu Bansal][skillnter].

[skillnter]: https://github.com/Skillnter/
[http-error-kit]: https://www.npmjs.com/package/http-error-kit
