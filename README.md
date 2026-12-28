# Fold Icons

原创单色线性图标库。一个 SVG 文件对应一个图标。构建后提供独立 SVG、React ESM 组件、TypeScript 声明、JSON 目录和可离线浏览的网页。项目暂用名 fold-icons-starter，默认禁止发布。

## 开发

使用 Node.js 22 或 24，在项目根目录执行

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

打开 icons/smart-album.svg，用几何元素替换模板中的整行注释。模板未完成时检查会失败。参考 DESIGN.md 和 icons/image.svg。分类来自 data-category，搜索词来自 data-keywords。无需维护导出列表。执行 npm run check 快速校验，再执行 npm test 生成新版本并测试。不要直接编辑 dist 和 preview。

## 其他产品如何使用

未发布时在库目录执行 npm pack，在消费项目中执行 npm install 加生成的 tgz 绝对路径。发布后换成正式包名。下例使用开发占位名，正式命名后需要替换。

```tsx
import { Bloom, ArrowLeft } from 'fold-icons-starter'

export function Back() {
  return <button><ArrowLeft size={20} />返回<Bloom size={16} /></button>
}
```

React 18+ 项目按名称导入。默认 size 为 24，颜色继承文字颜色，描边宽度为 1.75。图标默认作为装饰隐藏于辅助技术，独立表达含义时传入 role="img" 和 aria-label。保持默认描边可保证全产品一致。

非 React 项目无需安装 React，使用 fold-icons-starter/svg/bloom.svg 或读取 fold-icons-starter/catalog.json。通过 img 加载外部 SVG 时不会继承页面文字颜色，需要动态换色时使用内联 SVG。

## 首次发布

1. 选定 npm 包名和授权方式。建议使用自己的作用域，例如 @your-scope/icons。确认有该作用域发布权限。在 package.json 修改 name 和 license，确认允许发布后移除 private 字段。同步更新本文中的导入示例。执行 npm install --package-lock-only。
2. 执行 npm login 和 npm whoami 确认账号，执行 npm test 与 npm pack --dry-run 检查清单。预览页复制的 React 代码会使用新的包名。发布包只包含 dist、README、CHANGELOG、package.json 和未来添加的许可证等 npm 默认文件。
3. 首次公开发布执行 npm publish --access public。私有分发请按账号和组织配置选择访问权限。仓库不含凭据。

## 后续更新

更新 CHANGELOG.md。仅修复图形用 npm version patch，新增图标用 npm version minor，删除、重命名或破坏已有接口用 npm version major。在 Git 仓库中先提交改动，npm version 通常会创建提交和标签。再测试、检查打包清单并发布。提交更新后的 docs/index.html，依赖项目按需升级。已发布的版本号不复用。

## 发布预览页到 GitHub Pages

1. 打开 [Pages 设置](https://github.com/shulkme/icons/settings/pages)，选择 Deploy from a branch。
2. 选择 main 分支和 /docs 目录，点击 Save。
3. 以后更新图标或网页时运行 npm test，将生成的 docs/index.html 随源码一起提交并推送到 main。

templates 中的 Actions 工作流仅供将来切换部署模式时参考，默认不启用。
