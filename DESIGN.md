# shulk/icons 绘制规范

| 项目 | v0.1 约定 |
| --- | --- |
| 画布 | 24 × 24，中心 (12,12) |
| 安全区 | 描边中心线在 2 至 22 内，常规外轮廓优先 3 至 21 |
| 线框 outline | 2 单位，端点和拐角均为 round，fill 为 none |
| 实心 filled | 使用独立闭合轮廓，fill 为 currentColor，fill-rule 为 evenodd，无描边 |
| 色彩 | currentColor，不在单个图形上定义颜色 |
| 矩形 | 短边至少 4，短边小于 10 时 rx=2，其余 rx=3 |
| 圆形 | 半径至少 1，标准外圆半径 9 |
| 路径 | 绝对坐标 M L H V Q C Z，优先整格或半格，闭合轮廓用 Z |
| 命名 | 文件名和图标标识使用 kebab-case，以字母开头，允许数字分段。组件名使用 PascalCase 并追加 Icon，例如 arrow-left.svg → ArrowLeftIcon、file-code-2.svg → FileCode2Icon |

## 扩展原则

每个图标必须同时提供 `icons/<name>.svg` 和 `icons/filled/<name>.svg`。两版保持相同的语义、视觉重心与朝向。实心版通过同一个 path 的闭合子路径挖空，在小尺寸下保留关键负空间。仅在线框版填写分类、关键词。

沿用同类物体轮廓。圆形参考 clock，方形参考 panel，文件夹参考 folder。附加角标前先删掉被遮挡的轮廓，禁止用白色蒙版盖线。优先保留能说明含义的最少笔画。相邻平行线尽量留出至少 1.25 单位净空。

只允许 svg 直接包含 path、circle、rect。path 只写 d，circle 只写 cx、cy、r，rect 只写 x、y、width、height、rx。不要带入编辑器元数据、变换、内联样式、外部引用或注释。Figma 导出后保留中心线，展开变换并将路径放入模板。

## 验收

1. 在预览页切换网格，对照同类图标检查视觉重心和弧线过渡。
2. 在 16、20、24、32 px 及深浅背景检查。小尺寸下留意封口、交叉、过密和误读。
3. 用 npm test 检查源文件和生成组件。曲线边界采用采样检查，路径里的圆角曲率、留白与语义仍需人工验收。
4. 调整通用标准时，同步修改 scripts/design.mjs、现有 SVG、React 输出、预览页规范、测试以及本文。
