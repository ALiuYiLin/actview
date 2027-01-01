# @actview/lucide

Lucide icon library for [ActView](https://github.com/actview/actview) applications.

- **1,768 icons** plus Lucide's common aliases
- **Precompiled** `defineComponent` icons — consumers do not need an extra compiler plugin for the icons
- **`LucideProvider`** via ActView Context (reactive, nestable, SSR-friendly)
- **Named imports from the package root** — `import { SquareSquare } from '@actview/lucide'`; tree-shakeable ESM with deep imports (`@actview/lucide/icons/camera`) also available
- Searchable docs icon browser with Lucide categories and tags
- TypeScript types for icons, props, and custom `IconNode` definitions

文档位于仓库的 [`ecosystem/lucide/docs`](https://github.com/actview/actview/tree/main/ecosystem/lucide/docs) 目录；本地运行方式见 [docs/README.md](https://github.com/actview/actview/blob/main/ecosystem/lucide/docs/README.md)。

## Installation

```sh
pnpm add @actview/lucide actview @actview/jsx
pnpm add -D @actview/compiler
```

Configure ActView's compiler in Vite:

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import { actviewPlugin } from '@actview/compiler/vite'

export default defineConfig({
  plugins: [actviewPlugin()],
})
```

The icons themselves are already compiled; this configuration is for your own `.tsx` components.

## Usage

```tsx
import { createApp } from 'actview'
import { Camera, LucideProvider, Search } from '@actview/lucide'

function App() {
  return (
    <LucideProvider size={32} color="#2563eb">
      <Camera />
      <Search aria-label="搜索" />
    </LucideProvider>
  )
}

createApp(App).mount('#app')
```

### Imports

```tsx
// Main entry: named imports from the package root (recommended)
import { Camera, House, SquareSquare } from '@actview/lucide'

// Namespace
import * as icons from '@actview/lucide/icons'

// Deep import (optional; load a single icon module explicitly)
import Camera from '@actview/lucide/icons/camera'

// Custom icons
import { Icon, createLucideIcon, type IconNode } from '@actview/lucide'
```

### Icon props

| Prop | Type | Description |
| --- | --- | --- |
| `size` | `string \| number` | Width and height; defaults to `24` |
| `color` | `string` | SVG `stroke`; defaults to `currentColor` |
| `strokeWidth` | `string \| number` | SVG stroke width; defaults to `2` |
| `absoluteStrokeWidth` | `boolean` | Calculates `strokeWidth * 24 / size` |
| `class` | `string` | Merged into the SVG classes |
| `className` | `string` | React-style alias merged into `class` |
| `children` | `VNodeChildren` | Additional SVG children, e.g. `<desc>` |
| `scopedId` | `string` | Optional `@10coding/jsx-scoped` attribute name bound to the root `<svg>` |

Other valid SVG attributes are forwarded to the root `<svg>`. Common camelCase SVG prop names (`strokeLinecap`, `strokeLinejoin`, `strokeDasharray`, `fillOpacity`, `clipPath`, etc.) are normalized to kebab-case attribute names.

### LucideProvider

```tsx
<LucideProvider
  size={20}
  color="currentColor"
  strokeWidth={1.75}
  class="toolbar-icon"
>
  <Camera />
  <House />
</LucideProvider>
```

Icon props override provider props. Nested providers override outer providers. Provider props are reactive and update descendant icons.

`useLucideContext()` returns `ComputedRef<LucideConfig> | undefined` and should be called during setup or render; read `.value` to keep reactivity.

### Custom icons

```tsx
import { createLucideIcon, type IconNode } from '@actview/lucide'

const badgeNode: IconNode = [
  ['circle', { cx: '12', cy: '12', r: '9' }],
  ['path', { d: 'm9 12 2 2 4-4' }],
]

const Badge = createLucideIcon('badge-check-custom', badgeNode)
```

`Icon` is the underlying SVG renderer if you want to pass an `iconNode` directly.

### SSR

`LucideProvider` uses ActView Context, so it works in `renderToString` and `renderToStringAsync`. Icons have no browser-only dependencies.

```tsx
import { renderToStringAsync } from 'actview'

const html = await renderToStringAsync(
  <LucideProvider size={32} color="#2563eb">
    <Camera />
  </LucideProvider>,
)
```

### Accessibility

- Icons default to `aria-hidden="true"`.
- Passing `aria-*`, `role`, `title`, or children disables the automatic `aria-hidden`.
- Prefer `aria-label`, `aria-labelledby`, or a `<desc>` child for semantic icons.
- Current ActView SVG tag handling does not create `<title>` children in the SVG namespace; avoid relying on `<title>` for accessible names.
- `aria-hidden={false}` is passed through as `aria-hidden="false"` following current ActView ARIA semantics.

## Development

```sh
# Build JS and type declarations (icons are checked-in snapshots)
pnpm --filter @actview/lucide build

# Run tests from the repository root
pnpm exec vitest run ecosystem/lucide/test

# Documentation site (vitepress-actview)
pnpm --filter @actview/lucide docs:dev
pnpm --filter @actview/lucide docs:build
pnpm --filter @actview/lucide docs:typecheck

# Regenerate the docs icon browser data from a Lucide checkout
node scripts/generate-docs-metadata.mjs <path-to-lucide-repository>
```

From the repository root, the docs can also be started with `pnpm lucide:docs:dev`.

### Icon snapshot

`src/icons` and `src/aliases` contain generated Lucide icon modules. They are **checked-in snapshots** and are not regenerated by the normal build. Do not edit them by hand.

- Baseline: migrated from Lucide's `packages/lucide-actview` (adapter version `0.0.1`, Lucide workspace HEAD `883bd57b`).
- The package currently contains about 2,030 generated modules.
- The docs icon browser metadata is generated from the same Lucide baseline's `icons/*.json` and `categories/*.json`.
- To update icons, regenerate from Lucide upstream and replace the snapshot as a whole.

### Build layout

- `dist/esm/**/*.mjs` — preserved module tree for deep imports
- `dist/types/**/*.d.ts` — per-module declarations
- Exports: `.`, `./icons`, `./icons/*`, `./package.json`

## ActView-specific notes

- Every icon is already wrapped by `defineComponent`; consumers do not need an additional compiler plugin just to use the generated icons.
- `ref` on an icon component points to the component instance, following ActView component semantics. ActView component refs are not forwarded to the underlying `<svg>` element; use DOM queries or a wrapper element if you need the SVG node itself.
- `useLucideContext()` returns a computed ref because ActView component setups run once. Read `.value` inside the render function to stay reactive.
- `LucideProvider` uses ActView 5's `createContext` / `useContext`, so its defaults participate in SSR when a Provider is present.
- The optional `scopedId` prop (used by `@10coding/jsx-scoped`) is bound to the root `<svg>` as a scope attribute, so scoped styles can target icon elements.

## License

ISC. The package includes Lucide's [LICENSE](./LICENSE), including the MIT-licensed icons derived from the Feather project.
