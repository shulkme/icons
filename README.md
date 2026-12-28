# shulk/icons

面向 React 18+ 的原创线性图标库。首期只发布 `@shulk/icons`，包含 ESM 组件和 TypeScript 声明。SVG 源文件、JSON 目录和预览网站保留在项目中。

## 开发

首版包含 140 个图标，支持 outline、filled 两种变体。数字分段直接拼入组件名，例如 `file-code-2` 对应 `FileCode2Icon`，`columns-3` 对应 `Columns3Icon`。

预览站使用 Vite、React 19、TypeScript、Tailwind CSS v4 和 @base-ui/react。建议使用 Node.js 22.12+ 或 24，在项目根目录执行

```sh
npm ci
npm test
npm run dev
```

访问 http://127.0.0.1:4173 。保存 icons 或 site 里的文件后自动重建并刷新。用 Ctrl+C 停止。也可直接打开 preview/index.html，或把 preview 目录部署到任意静态托管服务。运行 npm run build 后预览文件会更新。

## 新增图标

```sh
npm run add -- smart-album 媒体 智能 相册
```

分别编辑 `icons/smart-album.svg` 和 `icons/filled/smart-album.svg`，用几何元素替换模板中的整行注释。模板未完成时检查会失败。参考 DESIGN.md 和两种 image.svg。分类来自线框文件的 data-category，搜索词来自 data-keywords。无需维护导出列表。执行 npm run check 快速校验，再执行 npm test 生成新版本并测试。不要直接编辑 dist、preview 和 docs。

## 其他产品如何使用

未发布时在库目录执行 npm pack，在消费项目中执行 npm install 加生成的 tgz 绝对路径。发布后可执行 `npm install @shulk/icons`。

```tsx
import { IconProvider, BloomIcon, ArrowLeftIcon } from '@shulk/icons'

export function Back() {
  return (
    <IconProvider variant="outline" color="currentColor" size={20} strokeWidth={1.5}>
      <button><ArrowLeftIcon />返回</button>
      <IconProvider color="#88b931">
        <BloomIcon variant="filled" size={16} />
      </IconProvider>
    </IconProvider>
  )
}
```

## IconProvider 与图标属性

将 `IconProvider` 放在应用根部即可设置全局默认值。组件显式传入的每个属性优先，其次为最近一层指定该属性的 Provider，最后使用库内默认值。无需 Provider 也可单独使用图标。React Server Components 项目中使用上下文的组件需要客户端边界。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| variant | 'outline' 或 'filled' | outline | 切换同一图标的两套路径 |
| size | number 或 string | 24 | 同时控制宽高，支持 1em |
| color | string | currentColor | 跟随文字颜色，也支持 CSS 颜色值 |
| strokeWidth | number 或 string | 2 | 仅线框版使用，基于 24 单位画布 |
| strokeMode | StrokeMode | adaptive | adaptive 自适应、relative 等比、absolute 固定 |
| minStrokeWidth | number | 1.5 | 自适应模式的最小线宽，单位为 CSS px |
| absoluteStrokeWidth | boolean | 未设置 | 兼容旧版。true 为固定，false 为等比，同层 strokeMode 优先 |

默认自适应线宽为 `max(minStrokeWidth, size * strokeWidth / 24)`。例如 `<IconProvider strokeMode="adaptive" strokeWidth={2} minStrokeWidth={1.5}>` 下的 16、24、48px 图标实际描边分别为 1.5、2、4px。使用数值或 px 尺寸和数值线宽时生效。对于 1em、百分比等不能直接换算的尺寸，回退到等比缩放。若 CSS 额外改变图标大小，计算仍以传入的 size 为准。

例如 `<SearchIcon size={16} strokeWidth={1.5} absoluteStrokeWidth />` 在 16px 下保持 1.5 CSS 像素的描边。该属性也可传给 IconProvider，子组件可用 `absoluteStrokeWidth={false}` 恢复比例缩放。实心版不使用描边。

React 18+ 项目按名称导入。图标默认作为装饰隐藏于辅助技术，独立表达含义时传入 role="img" 和 aria-label。对外类型包括 IconProps、IconProviderProps、IconVariant 和 IconDefaults。

组件统一使用 PascalCase 名称和 `Icon` 后缀。源文件 `arrow-left.svg` 的标识为 `arrow-left`，对应的 React 导出为 `ArrowLeftIcon`。新增图标时无需在文件名中填写后缀。旧版调用方请同步修改 import 和 JSX，例如将 `Search` 改为 `SearchIcon`。公共属性类型仍为 `IconProps`。

## Tree shaking

每个图标都是独立的 ESM 模块。包入口使用静态具名导出，并声明 `sideEffects: false`。在支持 tree shaking 的生产构建中，直接按名称导入即可移除未使用的图标。避免用 `import * as icons` 再用运行时字符串访问 `icons[name]`。如需动态切换，显式导入候选图标并组成小型映射。

`npm test` 会用 esbuild 验证使用零个、一个和两个图标时实际保留的模块。安装包包含所有 React 组件，应用构建体积取决于实际引用。独立 SVG 可在预览页下载。

## 首次发布

1. 确认账号具有 `@shulk` 作用域的发布权限。选定授权方式，在 package.json 设置 license，准备发布时移除 private 字段并执行 npm install --package-lock-only。
2. 执行 npm login 和 npm whoami 确认账号，执行 npm test 与 npm pack --dry-run 检查清单。发布包只包含 React 组件、入口、类型声明、README、CHANGELOG、package.json 和未来添加的许可证等 npm 默认文件。
3. 首次公开发布执行 npm publish --access public。私有分发请按账号和组织配置选择访问权限。仓库不含凭据。

## 后续更新

更新 CHANGELOG.md。仅修复图形用 npm version patch，新增图标用 npm version minor，删除、重命名或破坏已有接口用 npm version major。在 Git 仓库中先提交改动，npm version 通常会创建提交和标签。再测试、检查打包清单并发布。提交更新后的 docs/index.html，依赖项目按需升级。已发布的版本号不复用。

## 发布预览页到 GitHub Pages

1. 打开 [Pages 设置](https://github.com/shulkme/icons/settings/pages)，选择 Deploy from a branch。
2. 选择 main 分支和 /docs 目录，点击 Save。
3. 以后更新图标或网页时运行 npm test，将生成的 docs/index.html 随源码一起提交并推送到 main。

templates 中的 Actions 工作流仅供将来切换部署模式时参考，默认不启用。
