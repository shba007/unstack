<p align="center">
  <picture>
    <source srcset="https://raw.githubusercontent.com/shba007/unstack/main/public/logo-dark.png" media="(prefers-color-scheme: dark)">
    <source srcset="https://raw.githubusercontent.com/shba007/unstack/main/public/logo-light.png" media="(prefers-color-scheme: light)">
    <img src="https://raw.githubusercontent.com/shba007/unstack/main/public/logo-light.png" alt="UnStack Logo" width="128">
  </picture>
</p>

<h1 align="center">UnStack</h1>

<p align="center">
  <b>Print your favorite framework info into cli</b><br>
  Instant ASCII brand art and live package analytics for 45 web frameworks & developer tools directly in your terminal.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@shba007/unstack"><img src="https://img.shields.io/npm/v/@shba007/unstack?color=blue" alt="npm version"></a>
  <a href="https://www.npmjs.com/package/@shba007/unstack"><img src="https://img.shields.io/npm/dm/@shba007/unstack?color=blue" alt="npm downloads"></a>
  <a href="https://github.com/shba007/unstack/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/@shba007/unstack?color=blue" alt="License: MIT"></a>
  <a href="https://bun.sh"><img src="https://img.shields.io/badge/Bun-%5E1.2.9-black?logo=bun" alt="Bun"></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/Node.js-%5E20.15%20%7C%7C%20%5E22.11-green?logo=node.js" alt="Node.js"></a>
</p>

---

**UnStack** is a developer tool and programmatic library that renders high-fidelity ASCII brand art and real-time framework intelligence inside your terminal. It queries GitHub and npm registry APIs on the fly to deliver side-by-side logo art, release versioning, author details, star counts, and scaffolding commands.

### Features

- 🎨 **Side-by-Side Terminal Art**: Converts official SVG framework logos into ANSI-colored ASCII art rendered side-by-side with formatted metadata.
- ⚡ **Live Ecosystem Analytics**: Fetches real-time GitHub repository statistics (stars, descriptions) and npm registry release tags with relative timestamps.
- 🗂️ **45 Web Frameworks & Tools**: Comprehensive coverage across Frontend, Backend, FullStack, Languages, Styling, and Machine Learning libraries.
- 🎯 **Interactive & Scriptable CLI**: Interactive terminal selector powered by brand-colored prompts or non-interactive direct queries via `-f` / `--framework`.
- 🧩 **Dual Module API**: Full ESM and CommonJS programmatic exports (`getColor`, `getImage`, `getDetails`, `FrameworkName`) with complete TypeScript declarations.
- 📦 **Standalone Binaries**: Built with Bun into standalone single-executable binaries for macOS (ARM64/x64), Linux (x64), and Windows (x64).

---

## Visual Demo

<p align="center">
  <video controls src="https://raw.githubusercontent.com/shba007/unstack/main/public/preview.mp4" title="UnStack Demo" loop muted autoplay width="100%"></video>
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/shba007/unstack/main/public/2.webp" alt="UnStack React Demo" width="49%">
  <img src="https://raw.githubusercontent.com/shba007/unstack/main/public/3.webp" alt="UnStack Nuxt Demo" width="49%">
</p>

---

## CLI Usage

Run without installation via `npx` or `bunx`:

```sh
# Launch interactive fuzzy selector (brand-colored menu)
npx @shba007/unstack@latest

# Query a specific framework directly using flag or alias
npx @shba007/unstack@latest -f react
npx @shba007/unstack@latest --framework fastapi
```

Or run with `bunx`:

```sh
bunx @shba007/unstack@latest -f vue
```

### CLI Options

| Flag              | Type      | Default                | Description                                                                                          |
| :---------------- | :-------- | :--------------------- | :--------------------------------------------------------------------------------------------------- |
| `-f, --framework` | `string`  | _(Interactive prompt)_ | Case-sensitive identifier of the framework to display (e.g. `react`, `adonis`, `fastapi`, `django`). |
| `--help`          | `boolean` | `false`                | Display command usage and available options.                                                         |
| `--version`       | `boolean` | `false`                | Output current installed version (`1.0.8`).                                                          |

> [!NOTE]
>
> - When `-f` / `--framework` is omitted, UnStack launches an interactive terminal prompt powered by `@inquirer/prompts`, listing all 45 frameworks styled with their official brand hex colors.
> - Passing an unrecognized framework identifier prints an error (`ERROR Invalid framework: <val>`) and exits with status code `1`.
> - UnStack writes strictly to `stdout` and `stderr`; no configuration or output files are written to disk. Terminal width adapts dynamically based on `process.stdout.columns` (fallback: 80 columns).

---

## Supported Frameworks & Ecosystem Tools

UnStack provides verified support for **45** web frameworks and ecosystem tools:

| Category                  | Count | Supported Framework Identifiers                                                                                                                                                             |
| :------------------------ | :---: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Frontend & UI**         |  19   | `alpine`, `angular`, `astro`, `docus`, `embroider`, `glimmer`, `lit`, `mithril`, `preact`, `qwik`, `react`, `remix`, `solid`, `stencil`, `svelte`, `tinijs`, `vitepress`, `vue`, `vuepress` |
| **Backend & APIs**        |  10   | `adonis`, `django`, `express`, `fastapi`, `fastify`, `feathers`, `flask`, `koa`, `nestjs`, `nitro`                                                                                          |
| **FullStack & Meta**      |  11   | `analog`, `ember`, `fresh`, `gatsby`, `gridsome`, `hydrogen`, `meteor`, `next`, `nuxt`, `redwood`, `svelte-kit`                                                                             |
| **Languages & Ecosystem** |   5   | `python`, `tailwindcss`, `tensorflow`, `tensorflowjs`, `typescript`                                                                                                                         |

### Displayed Metadata Fields

When inspecting a framework, UnStack renders the following details:

- **Name**: Official framework name (e.g. `React`, `AdonisJS`, `FastAPI`, `Vue.js`).
- **Author**: Creator or organization maintaining the framework (e.g. `Facebook`, `Evan You`, `Harminder Virk`).
- **Description**: Repository summary pulled live from GitHub (with npm fallback).
- **Github**: Link to the official GitHub repository (`https://github.com/<owner>/<repo>`).
- **Npm**: Official npm package link (`https://www.npmjs.com/package/<pkg>`).
- **Published At**: Initial publish date alongside relative elapsed time.
- **Stars**: Real-time GitHub stargazers count fetched via ungh.cc.
- **Version**: Current `stable` release version with release distance, plus `next` (pre-release) version if newer.
- **Website**: Official framework documentation and homepage.
- **Init Commend**: Recommended CLI scaffolding command(s) (e.g. `npm create vite@latest -- --template react`).

---

## Programmatic API

### Installation

Install the package into your project:

```sh
# ✨ Auto-detect package manager
npx nypm install @shba007/unstack

# npm
npm install @shba007/unstack

# pnpm
pnpm add @shba007/unstack

# bun
bun add @shba007/unstack

# yarn
yarn add @shba007/unstack
```

### Module Imports

**ESM (Node.js, Bun):**

```ts
import { getColor, getDetails, getImage, FrameworkName } from '@shba007/unstack';
```

**CommonJS (Node.js):**

```js
const { getColor, getDetails, getImage, FrameworkName } = require('@shba007/unstack');
```

**CLI Subpath Export:**

```ts
import { main, runMain } from '@shba007/unstack/cli';
```

---

### API Reference & Examples

#### 1. `getDetails(framework)`

Asynchronously fetches real-time repository statistics from GitHub (`ungh.cc`) and release details from `registry.npmjs.org`.

> [!NOTE]
> `getDetails` displays an interactive `ora` loading spinner (`Loading Details` -> `Loaded Details`) in `stderr`/`stdout` while resolving network requests.

```ts
import { getDetails, FrameworkName } from '@shba007/unstack';

try {
  const details = await getDetails(FrameworkName.React);
  console.log(details);
} catch (error) {
  console.error('Failed to load framework details:', error);
}
```

**Return Type (`Promise<FrameworkDetails>`):**

```ts
{
  name: string;             // e.g. "React"
  author: string | string[];// e.g. "Facebook"
  description: string;      // e.g. "The library for web and native user interfaces."
  github: string;           // e.g. "https://github.com/facebook/react"
  npm: string;              // e.g. "https://www.npmjs.com/package/react"
  website: string;          // e.g. "https://react.dev"
  publishedAt: string;      // e.g. "26 Oct, 2011 (almost 15 years ago)"
  stars: number;            // e.g. 251026
  version: {
    stable: string | undefined; // e.g. "19.3.1 (about 24 hours ago)"
    next: string | undefined;   // e.g. "19.4.0-canary (...) " (if newer than stable)
  };
  initCommend: string[];    // e.g. ["npm create vite@latest -- --template react"]
}
```

---

#### 2. `getColor(framework)`

Synchronously returns the brand hex color string for the framework.

```ts
import { getColor, FrameworkName } from '@shba007/unstack';

const color = getColor(FrameworkName.FastAPI);
console.log(color); // "#009688"
```

- **Signature**: `getColor(framework: FrameworkName): string`
- **Side effects**: None (pure lookup).
- **Errors**: Throws `TypeError` if `framework` is not an existing key.

---

#### 3. `getImage(framework)`

Asynchronously converts the framework's SVG logo into a colored ANSI ASCII string using `@shba007/unascii` (width: 24, widthSkew: 2). Automatically uses local SVG assets when available, falling back to GitHub.

```ts
import { getImage, FrameworkName } from '@shba007/unstack';

const asciiArt = await getImage(FrameworkName.AdonisJS);
console.log(asciiArt);
```

- **Signature**: `getImage(framework: FrameworkName): Promise<string>`

---

## Vision and Roadmap

- [x] Add requested frameworks:
  - [x] AdonisJS
  - [x] Django
  - [x] Flask
  - [x] FastAPI
- [ ] Add JavaScript/TypeScript runtime profiles:
  - Node.js
  - Deno
  - Bun
- [ ] Add bundlers and build tools:
  - Webpack
  - Vite
  - Rollup
  - Parcel
  - Snowpack

---

## Development

<details>
<summary>Local Development Instructions</summary>

### Prerequisites

- [Bun](https://bun.sh/) `^1.2.9` (project package manager: `bun@1.4.2`)
- [Node.js](https://nodejs.org/) `^20.15.0 || ^22.11.0`

### Setup

```sh
# Clone repository
git clone https://github.com/shba007/unstack.git
cd unstack

# Install dependencies
bun install --frozen-lockfile
```

### Available Scripts

| Command              | Action                                                         |
| :------------------- | :------------------------------------------------------------- |
| `bun run play`       | Run CLI locally using `jiti examples`                          |
| `bun run dev`        | Launch Vitest in watch mode                                    |
| `bun run test`       | Run linter, type checks, and Vitest test suite with coverage   |
| `bun run test:types` | Run TypeScript compiler checks (`tsc --noEmit --skipLibCheck`) |
| `bun run lint`       | Lint codebase using `oxlint . --fix`                           |
| `bun run format`     | Format files using `oxfmt . --write`                           |
| `bun run build`      | Bundle library distributions via `unbuild`                     |
| `bun run bun:build`  | Build dist artifacts and compile standalone CLI binary         |
| `bun run clean`      | Clean build artifacts and coverage reports                     |

</details>

---

## License

Published under the [MIT](https://github.com/shba007/unstack/blob/main/LICENSE) license.

<br>

<p align="center">
  <a href="https://github.com/shba007/unstack/graphs/contributors">
    <img src="https://contrib.rocks/image?repo=shba007/unstack" alt="Contributors" />
  </a>
</p>