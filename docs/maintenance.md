# 设计与内容维护

## 从一次实际查阅出发

首页直接展示耗材和工艺两份参数目录，分别列出 3 个和 5 个分组。宽屏并排，窄屏上下排列，并提供跳转到对应目录的快捷链接。每组默认显示常用参数，其余条目可就地展开。点击参数名可直接打开演示或详解，点击分组名可进入该组索引。层高交互演示默认收起，宽屏位于耗材栏下方，窄屏位于两份目录之后。

耗材设置（`#materials`）、工艺设置（`#process`）及分组页只搜索当前范围。首页搜索和参数索引（`#index`）覆盖全站。手机端使用底部导航，详情页从 760 像素起让模型和说明并排，便于与切片软件分屏使用。

演示页先说明设置控制什么，再给模型和典型值，最后讲调节时机和验证方法。详解页提供软件路径、生效条件、调节取舍和单因素实验。例如回抽长度详解（`#reference/retractLength`）归在耗材的「回抽与耗材覆盖」，默认线宽详解（`#reference/defaultWidth`）归在工艺的「打印质量」。在本地开发服务器、预览服务器和构建生成的 `dist/offline.html` 上都可以使用这些网址片段。

每次只改变一个参数。切换档位保留当前视角和缩放，例如对比两圈和四圈墙时，截面里的骨架间距保持一致。速度通过相同时间内的运动轨迹示意，温度通过加热区域颜色示意。层高、墙层数和开启支撑另有真实切片对照，走线图来自 Bambu Studio 导出的 G-code。材料的拉丝、光泽和层间结合需做实物对照。复现步骤见 [真实 G-code 对照与复现步骤](slices.md)。

## 源码入口

| 路径 | 职责 |
| --- | --- |
| `src/main.jsx` | 应用外壳、Hash 路由、类别与分组索引、演示页和使用指南 |
| `src/components/Search.jsx`、`Directory.jsx`、`Reference.jsx` | 搜索输入与建议、首页目录、参数详解页 |
| `src/components/ui/` | 由 shadcn CLI 生成并随仓库管理的按钮、输入框、卡片和折叠基元 |
| `src/components/print-kit/` | 打印手册的复用组件、明暗蓝图主题及 SVG 工程图 |
| `src/components/Viewer.jsx` | 档位选择、键盘可用的操作和 Canvas 生命周期 |
| `src/data/lessons.js` | 参数名、软件路径、搜索别名、说明、实验和各档观察提示 |
| `src/data/additional.js` | 补充交互演示，由 `lessons.js` 汇入 |
| `src/data/glossary.js`、`parameterDetails.js`、`filamentExpansion.js`、`processExpansion.js` | 参数详解及界面版本，由 `glossary.js` 汇总 |
| `src/data/groups.js`、`search.js` | 类别与分组归属、条目标识与链接、范围检索和现象词的排查线索 |
| `src/data/slices.js`、`scripts/slices/` | 切片对照数据及 G-code 走线图生成工具 |
| `src/components/ThemeSwitch.jsx`、`index.html` | 默认深色、首屏主题恢复和手动切换 |
| `src/rendering/lab.js`、`diagrams.js` | 模型投影、动画、输入与主题插图 |
| `src/styles.css` | 移动端默认样式、宽屏断点和减少动态偏好 |
| `scripts/offline.mjs` | 从同一次生产构建生成独立离线文件 |

## 复用打印手册组件

在开发服务器、生产站点或 `dist/offline.html` 末尾加上 `#components`，可查看并操作组件样册。页面从 `src/components/print-kit/index.js` 导入业务组件。原有 `src/components/Directory.jsx`、`Search.jsx` 和 `Viewer.jsx` 负责绑定目录、检索和演示数据。参数 ID、配置键和说明继续维护在 `src/data/`，Canvas 教学演示维护在 `src/rendering/`。

`src/components/ui/` 内的 Button、Input、Card 和 Collapsible 是 shadcn 基元，样式通过 Tailwind CSS 及其 Vite 插件一并构建。Collapsible 的可访问状态由 Radix UI 提供，Button 也使用 Radix Slot 将按钮样式应用到链接等子元素。shadcn CLI 的配置位于 `components.json`，生成后的组件源码随仓库提交。主题样式与 SVG 都随生产构建打包，离线样册与目录共享同一套组件。

在 `src/` 下的页面组件中，可按需组合面板、分组和链接。

```jsx
import { GroupDisclosure, ParameterLink, SpecimenFigure, SpecimenPanel } from './components/print-kit/index.js'

const items = [
  { id: 'nozzle', name: '喷嘴温度' },
  { id: 'bed', name: '热床温度' },
]

<SpecimenPanel
  title="耗材设置"
  tone="material"
  count={items.length}
  figure={<SpecimenFigure kind="material" />}
>
  <GroupDisclosure
    items={items}
    initialCount={1}
    renderItem={(item) => <ParameterLink href={`#lesson/${item.id}`}>{item.name}</ParameterLink>}
  />
</SpecimenPanel>
```

`PrintPresetSelector` 接收 `choices`、`selectedIndex`、`onSelect` 和用于读屏的 `label`。父组件持有当前档位，`onSelect(index)` 收到零起始的档位索引。

面板 `tone="material"` 用于耗材，用暖色标记绕丝、游离丝端和丝径，盘架仍沿用工程图的蓝色。`tone="process"` 用于工艺，采用冷色标记试块剖面。类别标题提供对应的文字标识，方便区分两份目录。修改主题色时，在深色和浅色下分别核对文字、引线和键盘焦点在蓝图底色上的对比度，并在窄屏检查标注是否完整。

## 修改或新增参数

1. 在目标版本的 Bambu Studio 中核对分组、简体中文名、英文名、配置键与启用前提。记录软件版本。床温还要明确打印板和首层或其它层。
2. 使用唯一且稳定的 `id` 和 `groups.js` 中的 `group`，填写 `name`、`english`、`keys`、`aliases` 与完整 `path`。保留已发布的 ID 和网址片段，兼容用户收藏。别名使用常见叫法。需要按现象提供排查线索时，在 `search.js` 关联参数，并写明先看哪里、哪些条件也会影响结果。
3. 新增文字详解时按类别在 `filamentExpansion.js` 或 `processExpansion.js` 编辑，通过 `glossary.js` 汇总进入索引。填写 `meaning`、`condition`、`tradeoff`、`experiment`，并用 `related` 指向相关演示或参数详解。实验每次只改一个变量，说明固定条件和在什么位置观察什么变化。条目路由为 `#reference/<id>`。
4. 新增三维演示时在 `lessons.js` 或 `additional.js` 填写 `meaning`、`when`、`experiment`，在 `choices` 给出有序档位与观察提示。在 `lab.js` 核对每一档对应的几何或轨迹和渲染索引范围。条目路由为 `#lesson/<id>`。同页切换档位调用 `setIndex`，卸载时由 `destroy` 清理监听、观察器与动画帧。渲染器尊重系统减少动态偏好。
5. 运行 `pnpm build` 和 `pnpm test`。核对新条目在对应类别、分组和全站索引中可见，能通过别名或配置键找到，并可从详情链接和离线文件进入。演示改动还需在手机窄屏与桌面检查旋转、复位和各档说明。收录数量或分组有变化时，同步更新 README 的内容目录。
