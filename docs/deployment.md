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

当前生产域名为 [layerlab-one.vercel.app](https://layerlab-one.vercel.app/)。首次发布从公开仓库的已提交文件创建 Vercel 生产部署，并附上 Git SHA。Vercel 的 Git 导入接口未识别到该仓库，自动部署尚未启用。

## 再次发布

在本仓库根目录登录自己的 Vercel 账户，关联已有项目，确认项目后发布。生产别名会指向新的部署。

```sh
pnpm dlx vercel login
pnpm dlx vercel link --scope zzy2008s-projects --project layerlab
pnpm dlx vercel project inspect --scope zzy2008s-projects
pnpm dlx vercel deploy --prod --scope zzy2008s-projects
```

如需启用推送自动部署，在 Vercel 项目的 Settings → Git 中连接 `zzy2008/layerlab`。若列表没有该仓库，在 GitHub 中为 Vercel 应用授予该仓库访问权后重试。连接完成后，将生产分支设为 `main`，用下一次推送核对部署详情里的 Git SHA。

## 上线验收

- 打开生产域名，确认首页能搜索“床温”，进入“热床温度”并切换三个档位。
- 直接访问 `/#lesson/nozzle` 并刷新，确认仍显示“喷嘴温度”。当前路由使用 URL 片段，不依赖服务端重写。
- 打开 `/offline.html` 或将构建出的该文件复制到本地，断网后检查目录和三维演示。
- 本地已构建时，可设置 `LAYERLAB_TEST_URL` 为生产域名运行 `pnpm test`。在线用例访问指定域名，离线用例继续检查本地同一版本的产物。

构建失败时，先查看 Vercel 的 Build Logs 并对照本地 Node、pnpm 和锁文件版本。需要回退时，在项目 Deployments 中选择已验证的旧版本恢复生产流量；随后将修复同步回 Git。
