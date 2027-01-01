# 更新记录

## 0.2.9

- 加高 `sidebar-floating-left` 和 `sidebar-floating-right` 的外框，与 `sidebar-left` 等高。加粗线框版的内部竖线，改善小尺寸下的辨识度。
- 填充版的内侧边缘对齐图标中线，内外相邻的圆角共用圆心。

## 0.2.8

- 调整 `sidebar-floating-left` 和 `sidebar-floating-right` 的 Filled 样式。保留外框描边，用悬浮的实心圆角侧栏表示展开状态。Outline 样式不变。

## 0.2.7

- 新增 43 个图标，全库共 491 个。预览站略微调亮了面板和网格的边框。
- 新增 10 个分布与间距图标，以及 `rotate-object-left`、`rotate-object-right`、`ruler`、`chain`、`gradient`、`palette` 和 `appearance`。
- 新增 `check-check`、`folder-lock`、`heart-off`、`monitor-smartphone`、`tablet-smartphone`、`vibrate`、`vibrate-off` 和 `voicemail`。
- 新增 `clock-fading`、`layout`、`presentation`、`scroll`、`server` 和 `siren`。简化条形码，收小楼体底角，在蒙版圆外添加斜线。
- 新增「货币」分类和 12 个 `currency-*` 图标。支持按符号或货币代码搜索，人民币和日元共用 `currency-yen`。
- `Trash2Icon` 与 `Trash3Icon` 互换图形。空白桶身改用 `Trash2Icon`，带叉号的桶身改用 `Trash3Icon`。两种变体均已同步调整。
- **破坏性变更**：13 个对齐图标已更名，旧组件名不再导出。请同步更新导入和 JSX。预览站会识别收藏中的旧名称。

| 用途 | 原组件名 | 新组件名 |
| --- | --- | --- |
| 文字对齐 | `AlignLeftIcon`、`AlignCenterIcon`、`AlignRightIcon`、`AlignJustifyIcon` | `TextLeftIcon`、`TextCenterIcon`、`TextRightIcon`、`TextJustifyIcon` |
| 单元格对齐 | `AlignTopIcon`、`AlignMiddleIcon`、`AlignBottomIcon` | `CellTopIcon`、`CellMiddleIcon`、`CellBottomIcon` |
| 对象对齐 | `AlignObjectLeftIcon` 等 6 个方向 | 去掉 `Align` 前缀，例如 `ObjectLeftIcon` |

## 0.2.6

- 新增 49 个图标，移除 2 个重复图标，全库共 448 个。
- **破坏性变更**：移除 `PanelIcon` 和 `PanelLeftIcon`。使用这两个组件的项目请将导入和 JSX 改为 `SidebarLeftIcon`。
- 新增播放控制、画中画及退出画中画、投屏、信号、电池、蓝牙、网络等图标。补齐右侧栏关闭、垂直图钉、选区、钢笔、无障碍和排名等图标。
- 统一侧栏尺寸和扫描框拐角，优化键盘、二维码、铃铛、火箭、仪表盘等图标的小尺寸显示。
- 预览站新增「箭头」分类，排在「通用」之后。

## 0.2.5

- 新增 59 个图标，全库共 401 个。预览站新增「表格」和「图片编辑」分类。
- 新增 36 个表格图标，覆盖行列操作、单元格合并与拆分、表头、边框和对齐。
- 新增 22 个图片编辑图标，覆盖对象对齐与分布、形状布尔运算、图层顺序、翻转和蒙版。
- 新增 `SpinIcon`，使用八根明暗递变的圆头短线表示加载状态。组件默认静止，可通过 CSS 控制旋转。

## 0.2.4

- 新增 66 个图标，全库共 342 个。预览站新增「富文本」分类，包含文字样式、H1 至 H6 标题、段落排版和取色工具等 34 个图标。
- 新增语音、排序、投屏、人脸识别、钱包、行列分割和折叠展开等图标。
- 将 `TabletIcon` 调整为竖屏，将 `SheetIcon` 的两列宽度调整为 1∶2。

## 0.2.3

- 简化 `BookIcon` 的封面，将右下角书页改为内凹圆弧。加深 `BookOpenIcon` 的中缝弧度。
- 预览站默认使用英文，支持切换简体中文并记住语言选择。
- GitHub 和 npm 默认展示英文 README。npm 包新增中英文 README 和 MIT 许可证。

## 0.2.2

- 新增 20 个图标，图标库现有 276 个图标，均支持 Outline 和 Filled。
- 新增左右侧栏及浮动侧栏、屏幕位置、应用连接、未接来电、来电响铃、添加用户和锁定用户等图标。
- 新增数组、代码、函数、对象、粘贴文本、雪花、圆形下载、圆形加号和升级图标。

## 0.2.1

- 修复 `GemIcon` 和 `GlobeIcon` 的 Filled 分割线与 Outline 叠加时出现的缝隙。
- 预览站将使用指南替换为 npm 包入口，添加站点图标，并将复制和下载按钮分行显示。

## 0.2.0

- 新增 114 个图标，包括临时对话、图表、购物、设备、媒体、文件夹操作、无痕浏览、解锁和多标签。更新图钉与取消固定造型，链接调整为 45°，信用卡的磁条贯穿两侧。
- `CogIcon` 使用十二个短齿和三根辐条，`FocusIcon` 使用正方形外框和四个等长刻度。
- 破坏性变更。以下组件已去掉单独出现的数字后缀，请同步修改导入和 JSX。

| 旧名称 | 新名称 |
| --- | --- |
| `Building2Icon` | `BuildingIcon` |
| `CheckCircle2Icon` | `CheckCircleIcon` |
| `Columns3Icon` | `ColumnsIcon` |
| `FileCode2Icon` | `FileCodeIcon` |
| `Link2Icon` | `LinkIcon` |
| `Loader2Icon` | `LoaderIcon` |
| `MousePointer2Icon` | `MousePointerIcon` |
| `Wand2Icon` | `WandIcon` |

## 0.1.1

- 新增 `MaximizeIcon` 和 `MinimizeIcon`，用两段对角折线表示展开与收起。保留原有的带箭头版本 `Maximize2Icon` 和 `Minimize2Icon`。

## 0.1.0

- 图标按英文名 A–Z 排列。两种变体共用轮廓与线宽，纯线条完全一致。Filled 通过透明镂空保留内部细节，预览支持叠加检查。

- 侧栏、分栏与布局类图标使用局部填充，在主内容区域保留透明空间。

- 默认使用自适应描边，线宽下限为 1.5px。支持比例和固定模式，保留 absoluteStrokeWidth 兼容入口。

- 默认线宽从 1.75 调整为 2。图标和 IconProvider 支持 absoluteStrokeWidth，预览网格与多尺寸样本按设备像素对齐。

- 首版共 140 枚图标，每枚提供 outline 与 filled 两种变体，共 280 个图形。新增布局、设备、开发和安全分类。IconProvider 支持嵌套继承和组件级属性覆盖。
- 使用 Vite、React、Tailwind CSS v4 和 Base UI 重构全宽黑色网格预览站。

- React 组件只导出带 Icon 后缀的名称，例如 SearchIcon 和 ArrowLeftIcon。SVG 文件名与图标标识保持不变。

- 提供 React 组件和 TypeScript 声明，支持 tree shaking。
- 新增离线预览、图标模板和几何规范检查。
