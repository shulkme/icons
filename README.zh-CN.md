# @shulk/icons

[English](https://github.com/shulkme/icons/blob/main/README.md) · **简体中文**

一套为 React 设计的 SVG 图标。每个图标都有 Outline 和 Filled 两种变体，共用轮廓和线宽。支持 TypeScript、按需打包和全局样式设置。

[浏览图标并复制代码](https://shulkme.github.io/icons/) · [设计规范](https://github.com/shulkme/icons/blob/main/DESIGN.md) · [反馈问题](https://github.com/shulkme/icons/issues)

## 安装

适用于 React 18 及以上版本，使用 ESM 模块。

```sh
npm install @shulk/icons
```

## 第一个图标

图标默认跟随文字颜色，尺寸为 24px。可以通过 `size` 调整宽高，用 `variant="filled"` 切换填充样式。

```tsx
import { SearchIcon, HeartIcon } from '@shulk/icons'

export function Toolbar({ liked }: { liked: boolean }) {
  return (
    <div>
      <button type="button">
        <SearchIcon size={16} /> 搜索
      </button>
      <HeartIcon
        size={20}
        variant={liked ? 'filled' : 'outline'}
        color={liked ? '#e11d48' : 'currentColor'}
        role="img"
        aria-label={liked ? '已喜欢' : '未喜欢'}
      />
    </div>
  )
}
```

在[图标预览站](https://shulkme.github.io/icons/)搜索名称或关键词，选中图标即可复制 React 代码或下载 SVG。组件名使用 PascalCase 和 `Icon` 后缀，例如 `arrow-left` 对应 `ArrowLeftIcon`，`file-code` 对应 `FileCodeIcon`。

## 批量设置样式

用 `IconProvider` 为整个应用或一组组件设置默认值。下例中，两个图标都继承导航栏的文字颜色，只有主页图标使用填充样式。

```tsx
import { IconProvider, HomeIcon, SettingsIcon } from '@shulk/icons'

export function Navigation() {
  return (
    <IconProvider size={20} strokeWidth={2}>
      <nav>
        <a href="/" aria-current="page"><HomeIcon variant="filled" /> 首页</a>
        <a href="/settings"><SettingsIcon /> 设置</a>
      </nav>
    </IconProvider>
  )
}
```

每个属性独立继承。图标上显式传入的值优先，其次是最近一层设置过该属性的 Provider，最后使用库的默认值。

## 属性

| 属性 | 默认值 | 用法 |
| --- | --- | --- |
| `variant` | `outline` | `outline` 或 `filled`。箭头、波形等纯线条图标在两种模式下相同 |
| `size` | `24` | 数值或 CSS 长度，例如 `16`、`"1em"` |
| `color` | `currentColor` | CSS 颜色值，默认继承文字颜色 |
| `strokeWidth` | `2` | 以 24 × 24 画布为基准的描边宽度 |
| `strokeMode` | `adaptive` | `adaptive` 自适应、`relative` 等比缩放、`absolute` 固定像素 |
| `minStrokeWidth` | `1.5` | 自适应模式下的最小线宽，单位为 CSS px |
| `absoluteStrokeWidth` | 未设置 | 兼容属性，`true` 为固定，`false` 为等比。同层优先使用 `strokeMode` |

默认设置下，16、24、48px 图标的实际描边分别为 1.5、2、4px。自适应计算使用传入的数值或 px 尺寸。使用 `1em`、百分比等尺寸时按比例缩放。需要固定 1.5px 的描边时可写成 `<SearchIcon size={16} strokeMode="absolute" strokeWidth={1.5} />`。

图标组件还支持 `className`、`style` 等 SVG 属性。可导入的类型包括 `IconProps`、`IconProviderProps`、`IconDefaults`、`IconVariant` 和 `StrokeMode`。

## 无障碍与按需打包

- 装饰图标默认对辅助技术隐藏。只有图标的按钮应在按钮上设置 `aria-label`。独立表达含义的图标可设置 `role="img"` 和 `aria-label`。
- 每个图标都是独立的 ESM 模块。使用具名导入，支持 tree shaking 的构建工具可移除未使用的图标。需要动态切换时，显式导入候选图标并建立映射，避免用字符串索引整个图标库。

## 许可证

本项目采用 [MIT 许可证](https://github.com/shulkme/icons/blob/main/LICENSE)。
