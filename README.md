# douya-music

豆芽音乐 monorepo（pnpm workspace）。

可部署的应用都在 `apps/` 目录下，公共代码放 `packages/`（目前为空，约定见 `packages/README.md`）。

| 目录 | 说明 | 技术栈 | 本地端口 |
| --- | --- | --- | --- |
| `apps/web/` | Web 端 | umi max、 antd 6 | 8000 |
| `apps/mobile/` | 移动端 | Next.js 14、 antd-mobile | 3000 |

网易云音乐 API 服务（`@neteasecloudmusicapienhanced/api`，fork 自 NeteaseCloudMusicApiEnhanced/api-enhanced）
已于 2026-12-29 挪出本仓库，回到独立仓库维护：本地目录 `../music-api`（GitHub `YJKZHUZHU/music-api`）。

## 环境

- Node.js >= 22
- pnpm 12.31.0（已写在根目录 `package.json` 的 `packageManager` 字段里，corepack 会自动下载对应版本）

## 常用命令

都在仓库根目录执行。

```bash
pnpm install      # 安装两个项目的全部依赖（全仓库共用根目录这一份 pnpm-lock.yaml）
pnpm dev          # 启动 Web 端（等同 dev:web）
pnpm dev:web      # 只启动 Web 端            http://localhost:8000
pnpm dev:mobile   # 只启动移动端             http://localhost:3000
pnpm build        # 构建所有带 build 脚本的项目（目前是 Web 端和移动端）
pnpm lint         # 运行所有带 lint 脚本的项目
pnpm typecheck    # 运行所有带 typecheck 脚本的项目（目前只有 Web 端）
pnpm check:hoist  # 检查依赖提升配置，见下文“依赖提升”
```

各项目自己的脚本照旧可用：`pnpm --filter <包名> <脚本>`，或进入子目录直接 `pnpm <脚本>`。
包名分别是 `web`、`mobile`。

## 本地联调

- 前端依赖 API 服务，先在独立仓库里启动它：`cd ../music-api && pnpm dev`（http://localhost:3000）。
- Web 端请求统一带 `/api` 前缀，开发时由 `apps/web/.umirc.local.ts` 代理到 `http://localhost:3000`。
  这个文件不入库，每个克隆需要自己保留一份。
- `mock/mock.ts` 里定义过的路由（如 `GET /api/top/song`）优先于代理，返回的是 mock 数据。
- 移动端和 API 服务默认都用 3000 端口。API 服务已经在运行时再启动移动端，Next 会自动改用下一个可用端口（如 3001）。

## 依赖提升

全仓库只有根目录一份 `pnpm-lock.yaml`，子项目里不要再生成 lockfile。

`pnpm-workspace.yaml` 里 `hoistPattern` 的排除项不能随意删除：Next.js 的服务端构建会优先使用 pnpm
提升目录里的依赖版本，而提升目录是多个项目共用的，不排除的话 mobile 的服务端渲染会拿到
别的项目带来的错误版本（原因详见 `pnpm-workspace.yaml` 里的注释）。**改动任何项目的依赖之后，运行
`pnpm check:hoist`**，它会检查这份排除项是否仍然完整。

## Git 历史

三个项目原先各自是独立的仓库，2026-12-29 并入本仓库时把历史一起带进来了：每个旧提交的文件路径都移到了
对应的子目录下，提交内容、作者和时间不变，所以 `git log -- apps/...`、`git blame` 可以直接追溯到并入之前。
因为路径变了，旧提交的 SHA 和原仓库里的不一样。

- `apps/web/`（原名 `react-web-cloud-music/`）：原仓库的 `feature/ai` 分支（470 个提交）。它和原仓库的 `master`、`feature/umi4`、
  `feature/v2.0` 没有共同历史，后三者保存在归档分支 `archive/react-web-cloud-music/*` 里，没有并入 `main`。
- `apps/mobile/`（原名 `next-music/`）：原仓库的 `main` 分支（32 个提交）。
- `apps/music-api/`：原仓库的 `main` 分支（2130 个提交，包含上游 NeteaseCloudMusicApiEnhanced 的全部历史，
  其中有体积极大的历史二进制文件；上游提交上的 GPG 签名未能保留）。**已于 2026-12-29 挪出**，
  独立仓库从并入时的状态（`75e6d4d`）继续演进；本仓库里的 `apps/music-api/` 历史到此冻结，
  `git log -- apps/music-api/` 仍可追溯并入之前的完整历史。

## 注意

- 各子项目里的 `vercel.json` 保留在原位置。如果以后改为从本仓库部署，部署平台的项目根目录需要指向对应的子目录。
- `apps/web/.github/` 下的 workflow 是并入 monorepo 之前的，GitHub 只识别仓库根目录的 `.github/workflows`，
  放在子目录里不会执行。
- 根目录的 `LICENSE`（Apache-2.0）是本仓库的许可证。
