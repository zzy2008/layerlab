# LayerLab · Bambu Studio 设置手册

一份给切片初学者的中文交互手册。收录耗材和工艺两大类、8 个分组，共 98 项设置。其中 16 项提供三维演示，共 47 个档位，另有 82 项参数详解。层高、墙层数和开启支撑还提供真实切片对照。外观默认跟随系统，未检测到深色偏好时使用浅色。右上角可选择浅色、深色或恢复跟随系统。

[打开在线手册](https://layerlab-one.vercel.app/) · [耗材设置](https://layerlab-one.vercel.app/#materials) · [工艺设置](https://layerlab-one.vercel.app/#process) · [全部参数](https://layerlab-one.vercel.app/#index) · [组件样册](https://layerlab-one.vercel.app/#components) · [浏览层高演示](https://layerlab-one.vercel.app/#lesson/layer) · [下载单文件离线版](https://layerlab-one.vercel.app/offline.html)

[桌面首页截图](docs/desktop.png)

## 怎么用

1. 在首页直接浏览「耗材设置」和「工艺设置」目录。每组先列出常用参数，可展开其余条目，点参数名直达详情。也可打开类别或分组页，在当前范围内搜索。首页搜索和「参数索引」可查全部条目，支持中英文名、别名和配置键，例如 `wall_loops`。输入“拉丝”或“支撑难拆”可查看排查线索。
2. 在演示页点选典型值，也可展开首页目录后的「层高交互演示」。拖动模型可旋转，点加减按钮可缩放，复位按钮可恢复初始构图。桌面也支持滚轮缩放、方向键旋转、加减键缩放和 Home 复位。打开参数详解可查看界面路径、生效条件、调节取舍和单因素实验。
3. 按「回到 Studio 试一试」在自己的模型上重切片。温度、速度等档位是带条件的对比示例，实打前请核对耗材、打印板和机型预设。可在层高、墙层数和开启支撑页面查看根据实际 G-code 绘制的走线，以及软件估算的耗时和用料。

手机首页在全站搜索下方提供耗材和工艺两个快捷入口，可直接跳到对应目录。参数详情页在桌面端把三维模型与文字并排。详情页顶部可返回原列表，或按来源范围切换上一项和下一项。页末的上一项和下一项并列显示完整名称，也可返回原列表。直接打开 `/#lesson/nozzle` 这样的参数链接时，可按参数所属分组继续查阅。[手机首页截图](docs/mobile.png)

## 内容目录

| 类别 | 分组 | 参数示例 |
| --- | --- | --- |
| 耗材设置（35 项） | 耗材丝（13） | 喷嘴温度、流量比例、斜拼接缝类型 |
| | 部件冷却（13） | 最大部件风扇速度、起始层风扇 |
| | 回抽与耗材覆盖（9） | 回抽长度、回抽速度 |
| 工艺设置（63 项） | 打印质量（16） | 层高、默认线宽、熨烫类型 |
| | 模型强度（14） | 墙层数、顶部壳体层数、稀疏填充密度 |
| | 打印速度（11） | 首层速度、外墙速度、桥接速度 |
| | 支撑设置（12） | 开启支撑、支撑顶部 Z 距离、支撑阈值角度 |
| | 其他工艺（10） | Brim 宽度、Skirt距离 |

## 本地运行

在 `sites/layerlab` 目录运行。使用 Node.js 22.12 或更新的受支持版本，开发验证使用 Node.js 24。仓库通过 `packageManager` 指定 pnpm 10.32.1。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开终端输出的本机网址。在网址末尾加 `#materials` 进入耗材设置，`#process` 进入工艺设置，`#index` 查全部参数。也可用 `#group/retraction` 打开回抽分组、`#reference/retractLength` 打开回抽长度详解、`#lesson/layer` 打开层高演示。

运行以下命令构建并预览本地生产版。

```sh
pnpm build
pnpm preview
```

双击 `dist/offline.html` 即可断网查阅。目录、搜索、三维演示、真实走线预览和组件样册都内嵌在该文件中，同样支持上述网址片段。标准网站入口是 `dist/index.html`，通过 HTTP 服务访问。

## 测试

```sh
pnpm build
pnpm exec playwright install chromium
pnpm test
```

测试覆盖手机与桌面导航、搜索、参数深链接、连续查阅及列表状态恢复、47 个档位各自的画面和文字、离线打开，以及从 320 到 1440 像素的横向溢出检查。已有 Chrome 时可用环境变量 `PLAYWRIGHT_CHROME_PATH` 指定可执行文件路径。

## 设计、维护与部署

React 管理页面状态和组件生命周期，Vite 生成静态资源。首页在设置目录上方提供全站搜索。组件样册位于 `#components`，可试用章节导航、折叠目录与参数链接、参数搜索和层高档位。Canvas 2D 使用正交投影绘制三维几何；教学示意会放大层纹，实际用料和耗时请查看切片结果。

- [真实 G-code 对照与复现步骤](docs/slices.md)
- [设计与内容维护](docs/maintenance.md)
- [Vercel 部署与验收](docs/deployment.md)

本项目是独立制作的学习手册。中文名称和目录以 Bambu Studio 2.9.2 简体中文界面为参考，不同版本和设备上显示的选项可能不同。[官方参数定义](https://github.com/bambulab/BambuStudio/blob/v02.09.02.62/src/libslic3r/PrintConfig.cpp)
