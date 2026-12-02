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

生产域名为 [layerlab-one.vercel.app](https://layerlab-one.vercel.app/)，Vercel 项目为 `zzy2008s-projects/layerlab`。项目已连接上述 Git 仓库，跟踪 `main`，并启用生产域名自动分配。

## 再次发布

本地构建和测试通过后，将发布提交推送到 GitHub 的 `main`。在 Vercel 的 Deployments 中查看来自该提交的生产构建，等待状态变为 Ready，再按下文验收生产域名。若推送后没有生成构建，在项目的 Settings → Git 核对连接的仓库和生产分支。

需要手动发布时，从本仓库已提交且工作区干净的版本运行以下命令。生产别名会指向新的部署。

```sh
pnpm dlx vercel login
pnpm dlx vercel link --scope zzy2008s-projects --project layerlab
pnpm dlx vercel project inspect --scope zzy2008s-projects
pnpm dlx vercel deploy --prod --scope zzy2008s-projects
```

## 上线验收

- 在 Vercel 部署详情中核对生产部署的 Git SHA 与 GitHub `main` 一致。
- 打开生产域名，确认 `/#materials`、`/#process` 和 `/#index` 分别显示耗材、工艺和全部参数。在耗材设置中搜索“床温”，进入“热床温度”并切换三个档位。
- 直接访问 `/#lesson/nozzle` 并刷新，确认仍显示“喷嘴温度”。当前路由使用 URL 片段，不依赖服务端重写。
- 下载 `/offline.html` 并在本地断网打开，检查分类目录、搜索、三维演示和真实切片对照。
- 本地已构建时，可设置 `LAYERLAB_TEST_URL` 为生产域名运行 `pnpm test`。在线用例访问指定域名，离线用例继续检查本地同一版本的产物。

构建失败时，先查看 Vercel 的 Build Logs 并对照本地 Node、pnpm 和锁文件版本。需要回退时，在项目 Deployments 中选择已验证的旧版本恢复生产流量；随后将修复同步回 Git。
