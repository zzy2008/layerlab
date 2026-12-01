# LayerLab · Bambu Studio 设置手册

一份给切片初学者的中文交互手册。查找软件中的选项，切换典型值，在同一个模型、同一个视角下观察变化，再回到 Bambu Studio 验证。首版收录 6 组共 12 项设置，提供 35 个对比档位。

[打开在线手册](https://layerlab-one.vercel.app/) · [浏览层高演示](https://layerlab-one.vercel.app/#lesson/layer) · [打开单文件离线版](https://layerlab-one.vercel.app/offline.html)

![桌面端首页，右侧圆顶可切换层高](docs/desktop.png)

## 怎么用

1. 从「设置目录」进入软件分组，或者搜索中文名、英文名、别名或配置键。例如输入“墙层数”或 `wall_loops`。
2. 在参数页点选典型值。拖动模型以旋转，点击复位按钮恢复初始构图。桌面支持滚轮缩放、方向键旋转、加减键缩放和 Home 复位。
3. 按「回到 Studio 试一试」在自己的模型上重切片。温度、速度等档位是带条件的对比示例，实打前请核对耗材、打印板和机型预设。

手机端提供底部导航和单列参数卡片，桌面端把三维模型与文字并排。可用浏览器返回键恢复上一个页面，也可以直接分享 `/#lesson/nozzle` 这样的参数链接。[手机端截图](docs/mobile.png)

## 内容目录

| 软件分组 | 参数 |
| --- | --- |
| 耗材丝设置 | 喷嘴温度、热床温度 |
| 工艺 · 质量 | 层高、接缝位置 |
| 工艺 · 强度 | 墙层数、顶部壳体层数、稀疏填充密度、稀疏填充图案 |
| 工艺 · 速度 | 首层速度、外墙速度 |
| 工艺 · 支撑 | 开启支撑 |
| 工艺 · 其他 | Brim 宽度 |

## 本地运行

使用 Node.js 22.12 或更新的受支持版本，开发验证使用 Node.js 24。仓库通过 `packageManager` 指定 pnpm 10.32.1。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开终端输出的本机网址。构建生产版并预览：

```sh
pnpm build
pnpm preview
```

构建同时生成 `dist/offline.html`，其中包含完整的 React 应用、样式和三维绘图代码。可以把这个单文件复制给别人，双击后离线查阅。标准网站入口是 `dist/index.html`，通过 HTTP 服务访问。

## 测试

```sh
pnpm build
pnpm exec playwright install chromium
pnpm test
```

测试覆盖手机与桌面导航、搜索、参数深链接、35 个档位各自的画面和文字、离线打开，以及从 320 到 1440 像素的横向溢出检查。已有 Chrome 时可用环境变量 `PLAYWRIGHT_CHROME_PATH` 指定可执行文件路径。

## 设计、维护与部署

React 管理页面状态和组件生命周期，Vite 生成静态资源。Canvas 2D 使用正交投影绘制三维几何；教学示意会放大层纹，实际用料和耗时请查看切片结果。

- [设计与内容维护](docs/maintenance.md)
- [Vercel 部署与验收](docs/deployment.md)

本项目是独立制作的学习手册。中文名称和目录以 Bambu Studio 2.9.2 简体中文界面为参考，不同版本和设备上显示的选项可能不同。[官方参数定义](https://github.com/bambulab/BambuStudio/blob/master/src/libslic3r/PrintConfig.cpp)
