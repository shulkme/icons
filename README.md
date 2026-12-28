# @shulk/icons

**English** · [简体中文](https://github.com/shulkme/icons/blob/main/README.zh-CN.md)

SVG icons for React with TypeScript support and tree-shakable ES modules. Each icon has outline and filled variants that share the same geometry. Set defaults across your app with `IconProvider` or customize individual icons.

[Browse icons and copy code](https://shulkme.github.io/icons/) · [Design guidelines (Chinese)](https://github.com/shulkme/icons/blob/main/DESIGN.md) · [Report an issue](https://github.com/shulkme/icons/issues)

## Installation

Requires React 18 or later and an ESM-compatible build environment.

```sh
npm install @shulk/icons
```

## Your first icon

Icons inherit the text color and render at 24px by default. Use `size` to change both dimensions and `variant="filled"` to switch to a filled icon.

```tsx
import { SearchIcon, HeartIcon } from '@shulk/icons'

export function Toolbar({ liked }: { liked: boolean }) {
  return (
    <div>
      <button type="button">
        <SearchIcon size={16} /> Search
      </button>
      <HeartIcon
        size={20}
        variant={liked ? 'filled' : 'outline'}
        color={liked ? '#e11d48' : 'currentColor'}
        role="img"
        aria-label={liked ? 'Liked' : 'Like'}
      />
    </div>
  )
}
```

Search the [icon library](https://shulkme.github.io/icons/) by name or keyword. Select an icon to copy its React code or download its SVG. Component names use PascalCase and end in `Icon`. For example, `arrow-left` becomes `ArrowLeftIcon` and `file-code` becomes `FileCodeIcon`.

## Shared styles

Wrap your app or a group of icons in `IconProvider`. In this example, both icons inherit the navigation text color and only the home icon uses the filled variant.

```tsx
import { IconProvider, HomeIcon, SettingsIcon } from '@shulk/icons'

export function Navigation() {
  return (
    <IconProvider size={20} strokeWidth={2}>
      <nav>
        <a href="/" aria-current="page"><HomeIcon variant="filled" /> Home</a>
        <a href="/settings"><SettingsIcon /> Settings</a>
      </nav>
    </IconProvider>
  )
}
```

Each prop resolves independently. A prop set on the icon takes precedence, followed by the nearest provider that defines it, then the library default.

## Props

| Prop | Default | Description |
| --- | --- | --- |
| `variant` | `outline` | `outline` or `filled`. Line-only icons such as arrows look the same in both variants. |
| `size` | `24` | A number or CSS length such as `16` or `"1em"`. |
| `color` | `currentColor` | Any CSS color. Inherits the text color by default. |
| `strokeWidth` | `2` | Stroke width on a 24 × 24 canvas. |
| `strokeMode` | `adaptive` | `adaptive` scales with a minimum width, `relative` scales proportionally, and `absolute` uses a fixed pixel width. |
| `minStrokeWidth` | `1.5` | Minimum stroke width in CSS pixels in adaptive mode. |
| `absoluteStrokeWidth` | Unset | Compatibility option. `true` selects fixed width and `false` selects proportional scaling. An explicit `strokeMode` at the same level takes precedence. |

With the defaults, icons at 16px, 24px and 48px render with strokes of 1.5px, 2px and 4px respectively. Adaptive scaling works with numeric and pixel sizes. Relative sizes such as `1em` and percentages scale proportionally. For a fixed 1.5px stroke, use `<SearchIcon size={16} strokeMode="absolute" strokeWidth={1.5} />`.

Icons also accept SVG attributes such as `className` and `style`. Exported types include `IconProps`, `IconProviderProps`, `IconDefaults`, `IconVariant` and `StrokeMode`.

## Accessibility and tree shaking

- Decorative icons are hidden from assistive technology by default. Give icon-only buttons an `aria-label`. For standalone icons that convey meaning, use `role="img"` and an `aria-label`.
- Each icon is a separate ES module. Use named imports so your bundler can remove unused icons. For dynamic selection, import the icons you need and map them to keys. Indexing the entire library by name can include every icon in your bundle.

## License

Released under the [MIT License](https://github.com/shulkme/icons/blob/main/LICENSE).
