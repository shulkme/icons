# 维护者发布指南

## 首次上线

1. 确认 npm 账号有权公开发布到 `@shulk`，并确认项目授权条款。仓库根目录保持 `private: true`，避免直接发布开发项目。
2. 将工作流和打包脚本推送到 `shulkme/icons` 的 `main`。在 npm 尚无公开包时，工作流只构建和测试。
3. 在仓库根目录使用 Node.js 24 和 npm 11.5.1 或更新版本，执行以下命令。登录和双因素验证在自己的浏览器完成。

```sh
npm ci
npm login --auth-type=web --registry=https://registry.npmjs.org
npm whoami --registry=https://registry.npmjs.org
npm run pack:release
tar -tf dist/shulk-icons.tgz
```

确认包名、版本和文件清单后，执行一次 `npm run publish:first`。它重新测试、生成独立包并公开发布。若只想验证流程，运行 `npm publish ./dist/shulk-icons.tgz --access public --dry-run`。

4. 打开 [npm 包设置](https://www.npmjs.com/package/@shulk/icons/access)，在 Trusted Publisher 中选择 GitHub Actions。填写以下信息并允许直接执行 `npm publish`。

| 字段 | 值 |
| --- | --- |
| Organization or user | `shulkme` |
| Repository | `icons` |
| Workflow filename | `publish.yml` |
| Environment name | 留空 |

无需保存 npm 令牌到 GitHub。可信发布使用 GitHub 托管运行器的 OIDC 身份。限制对 main 和工作流文件的写入权限。详见 [npm 可信发布文档](https://docs.npmjs.com/trusted-publishers/)。

## 日常发布

- 推送图标源文件、生成逻辑、运行时或包配置到 main 后，[发布工作流](https://github.com/shulkme/icons/actions/workflows/publish.yml) 会运行测试并比对构建内容。只修改 README、设计文档或预览站不会触发发布。
- 版本以 npm 的 latest 为基准。内容变化时自动递增 patch，跳过已占用的版本。仓库版本号保留为发布下限，不自动回写或创建标签。要发布新的 minor 或 major，请按 npm 当前版本选择更高的目标版本，运行 `npm version 0.2.0 --no-git-tag-version` 等命令并提交两个清单文件。
- 在 Actions 中可手动对 main 运行工作流。相同构建与版本不会重复发布。若首次发布后更新失败，检查 npm 的发布授权和工作流名称，再手动重试。
- 正式包来自 `dist/shulk-icons.tgz`。包内包含独立组件、ESM 入口、运行时、类型声明、精简的 `package.json`、默认英文版 `README.md`、中文版 `README.zh-CN.md` 和 MIT 许可证 `LICENSE`。发布脚本会逐项验证清单。单独修改 README 或 LICENSE 后，文档随下一版发布。

## 预览站版本与分类

发布后将 `package.json` 和 `package-lock.json` 的版本同步到 npm 的最新稳定版，运行 `npm run build` 并提交 `docs/index.html`。可使用 `npm version 0.1.1 --no-git-tag-version`，将示例版本替换为实际版本。仅同步到已发布版本且构建内容相同，发布任务会跳过。HTTPS 预览页加载时会检查 npm 的 latest，若版本更高则更新页头。离线和本地文件使用构建时的版本。
