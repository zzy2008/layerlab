# 设计与内容维护

## 从一次实际查阅出发

首页提供全站搜索，标题区可进入耗材或工艺类别页。手机上的「耗材分组」和「工艺分组」会打开当前类别的子组直达链接，可点「关闭分组导航」收起。耗材和工艺目录分别列出 3 个和 5 个分组。每组先显示四个常用参数，其余条目可就地展开。参数名打开演示或详解，分组名打开该组索引。版式、主题与图形用法见 [视觉与交互设计](../DESIGN.md)。

耗材设置（`#materials`）、工艺设置（`#process`）及分组页只搜索当前范围。首页搜索和参数索引（`#index`）覆盖全站。未输入查询时，列表按章节呈现作用摘要，章节快捷入口将焦点与滚动位置移到本页标题，手机上的「跳到章节」随选择收起。参数摘要默认从 `meaning` 取第一句，若第一句依赖图示或上下文，可在 `src/data/catalogSummaries.js` 写明简短作用。查询命中配置键时显示该键，详情页保留完整键名。手机端使用底部导航，详情页从 760 像素起让模型和说明并排，便于与切片软件分屏使用。

演示页先说明设置控制什么，再给模型和典型值，最后讲调节时机和验证方法。详解页提供软件路径、生效条件、调节取舍和单因素实验。例如回抽长度详解（`#reference/retractLength`）归在耗材的「回抽与耗材覆盖」，默认线宽详解（`#reference/defaultWidth`）归在工艺的「打印质量」。在本地开发服务器、预览服务器和构建生成的 `dist/offline.html` 上都可以使用这些网址片段。

每次只改变一个参数。切换档位保留当前视角和缩放，例如对比两圈和四圈墙时，截面里的骨架间距保持一致。速度通过相同时间内的运动轨迹示意，温度通过加热区域颜色示意。层高、墙层数和开启支撑另有真实切片对照，走线图来自 Bambu Studio 导出的 G-code。材料的拉丝、光泽和层间结合需做实物对照。复现步骤见 [真实 G-code 对照与复现步骤](slices.md)。

斜拼接缝三档使用原理示意，选项名核对了 2.9.2.62 的英语定义与简体中文翻译。实际适用范围由工艺覆盖、墙线类型及智能条件共同决定。原链接 `#reference/filamentScarfType` 仍可打开演示，目录和搜索使用 `#lesson/filamentScarfType`。[官方选项定义](https://github.com/bambulab/BambuStudio/blob/v02.09.02.62/src/libslic3r/PrintConfig.cpp#L3284-L3295) · [走线路径选择](https://github.com/bambulab/BambuStudio/blob/v02.09.02.62/src/libslic3r/GCode.cpp#L6070-L6154)

## 源码入口

| 路径 | 职责 |
| --- | --- |
| `src/main.jsx` | 应用外壳、Hash 路由、演示页和使用指南 |
| `src/components/Search.jsx`、`Directory.jsx`、`Index.jsx`、`Reference.jsx` | 搜索输入与建议、首页目录、类别和分组索引、参数详解页 |
| `src/components/ui/` | 由 shadcn CLI 生成并随仓库管理的按钮、输入框和折叠基元 |
| `src/components/folio/` | 手册的复用组件和明暗主题 |
| `src/components/DomainMark.jsx`、`domain-mark.css` | 首页分类图形与响应焦点的局部动效 |
| `src/components/manual-pages.css`、`detail.css` | 参数索引、演示和详解的页面布局 |
| `src/components/Viewer.jsx` | 档位选择、键盘可用的操作和 Canvas 生命周期 |
| `src/components/VolumeControls.jsx`、`src/data/volumeExample.js` | 最大体积速度演示的目标速度控件、档位对比和示例参数计算 |
| `src/data/lessons.js` | 参数名、软件路径、搜索别名、说明、实验和各档观察提示 |
| `src/data/additional.js` | 补充交互演示，由 `lessons.js` 汇入 |
| `src/data/glossary.js`、`parameterDetails.js`、`filamentExpansion.js`、`processExpansion.js` | 参数详解及界面版本，由 `glossary.js` 汇总 |
| `src/data/groups.js`、`search.js` | 类别与分组归属、条目标识与链接、范围检索和现象词的排查线索 |
| `src/data/catalogSummaries.js` | 索引行的参数作用摘要 |
| `src/data/slices.js`、`scripts/slices/` | 切片对照数据及 G-code 走线图生成工具 |
| `src/components/ThemeSwitch.jsx`、`index.html` | 首屏主题、系统外观变化监听和手动切换 |
| `src/rendering/lab.js` | 模型投影、动画和视角交互 |
| `src/styles.css` | 页面外壳、首页布局和响应式导航 |
| `scripts/offline.mjs` | 从同一次生产构建生成独立离线文件 |

## 复用打印手册组件

在开发服务器、生产站点或 `dist/offline.html` 末尾加上 `#components`，可查看并操作组件样册。页面从 `src/components/folio/index.js` 导入组件。参数 ID、配置键和说明维护在 `src/data/`，Canvas 教学演示维护在 `src/rendering/`。

`src/components/ui/` 内的 Button、Input 和 Collapsible 由 shadcn CLI 生成并随仓库管理。Tailwind CSS 通过 Vite 插件构建样式。Collapsible 的展开状态、键盘操作及关联关系由 Radix UI 提供。shadcn CLI 的配置位于 `components.json`，主题入口为 `src/components/folio/theme.css`。导航、搜索、内容和组件样册共用这套明暗主题。

```jsx
import { FoldoutIndex, ParameterRow } from './components/folio/index.js'

const items = [
  { id: 'nozzle', name: '喷嘴温度' },
  { id: 'bed', name: '热床温度' },
]

<FoldoutIndex
  items={items}
  initialCount={1}
  renderItem={(item) => <ParameterRow href={`#lesson/${item.id}`}>{item.name}</ParameterRow>}
/>
```

- `ChapterIndex` 的每个章节有标题、地址、说明和参数数目。首页地址指向同页目录。
- `ParameterRow` 用于可点击的参数索引行，`FolioLink` 用于跳转到章节、分组或相关内容。
- `StepSelector` 接收档位数组 `choices`、当前档位 `selectedIndex`、回调 `onSelect` 和描述控件用途的 `label`。父组件保存选中状态，回调接收从零起算的档位索引。

调整主题时，分别检查浅色和深色下的链接、焦点与选中状态，并在窄屏检查搜索、目录入口和文字排版。折叠及档位的触控目标至少为 44 像素。开启系统的减少动态效果后，折叠内容随选择即时出现，首页分类图形保持静止。

在线和单文件离线版都默认跟随系统。首屏通过内联脚本在 React 加载前应用当前主题，检测不到系统深色偏好时使用浅色。`layerlab-theme` 保存手动选择的 `light` 或 `dark`，恢复跟随系统时移除该值。存储受限时，手动选择在当前页面生效。

## 修改或新增参数

1. 在目标版本的 Bambu Studio 中核对分组、简体中文名、英文名、配置键与启用前提。记录软件版本。床温还要明确打印板和首层或其它层。
2. 使用唯一且稳定的 `id` 和 `groups.js` 中的 `group`，填写 `name`、`english`、`keys`、`aliases` 与完整 `path`。保留已发布的 ID 和网址片段，兼容用户收藏。别名使用常见叫法。需要按现象提供排查线索时，在 `search.js` 关联参数，并写明先看哪里、哪些条件也会影响结果。
3. 新增文字详解时按类别在 `filamentExpansion.js` 或 `processExpansion.js` 编辑，通过 `glossary.js` 汇总进入索引。填写 `meaning`、`condition`、`tradeoff`、`experiment`，并用 `related` 指向相关演示或参数详解。实验每次只改一个变量，说明固定条件和在什么位置观察什么变化。条目路由为 `#reference/<id>`。
4. 新增三维演示时在 `lessons.js` 或 `additional.js` 填写 `meaning`、`when`、`experiment`，在 `choices` 给出有序档位与观察提示。在 `lab.js` 核对每一档对应的几何或轨迹和渲染索引范围。条目路由为 `#lesson/<id>`。同页切换档位调用 `setIndex`，卸载时由 `destroy` 清理监听、观察器与动画帧。渲染器尊重系统减少动态偏好。
5. 运行 `pnpm build` 和 `pnpm test`。核对新条目在对应类别、分组和全站索引中可见，能通过别名或配置键找到，并可从详情链接和离线文件进入。演示改动还需在手机窄屏与桌面检查旋转、复位和各档说明。收录数量或分组有变化时，同步更新 README 的内容目录。
