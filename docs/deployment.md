# Vercel 部署与验收

这是一个纯静态 React 应用，运行时使用随站点构建的内容和绘图代码，无需配置数据库或 API 密钥。

| Vercel 项目设置 | 值 |
| --- | --- |
| Git 仓库 | `zzy2008/layerlab` |
| 生产分支 | `main` |
| Framework Preset | Vite |
| Root Directory | 仓库根目录 |
| Install Command | `pnpm install --frozen-lockfile` |
| Build Command | `pnpm build` |
| Output Directory | `dist` |
| Node.js | 24.x |

在 Vercel 导入仓库并选择上述设置即可重建。连接 Git 后，向生产分支推送新的提交会触发构建；部署前先检查本地测试。构建版本应与部署详情中的 Git SHA 一致。

## 上线验收

- 打开生产域名，确认首页能搜索“床温”，进入“热床温度”并切换三个档位。
- 直接访问 `/#lesson/nozzle` 并刷新，确认仍显示“喷嘴温度”。当前路由使用 URL 片段，不依赖服务端重写。
- 打开 `/offline.html` 或将构建出的该文件复制到本地，断网后检查目录和三维演示。
- 本地已构建时，可设置 `LAYERLAB_TEST_URL` 为生产域名运行 `pnpm test`。在线用例访问指定域名，离线用例继续检查本地同一版本的产物。

构建失败时，先查看 Vercel 的 Build Logs 并对照本地 Node、pnpm 和锁文件版本。需要回退时，在项目 Deployments 中选择已验证的旧版本恢复生产流量；随后将修复同步回 Git。
