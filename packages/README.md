# packages

放公共代码的地方（monorepo 惯例：`apps/` 放可部署的应用，`packages/` 放被应用共享的包）。

这里每个子目录都是一个独立的 workspace 包（有自己的 `package.json`），应用通过
`pnpm --filter web add <包名>` 这样的方式按包名引入，依赖会写成 `workspace:*` 协议。

适合放的内容：

- API 类型定义和请求封装（web 和 mobile 都在调 `music-api`，目前两边各写了一份）
- 通用工具函数、hooks、常量
- 共享的 `tsconfig` / ESLint / Prettier 配置

新建包的注意事项：

- 包名建议加 scope，如 `@douya/shared`，避免和 npm 上的包重名。
- 纯 TS 源码包可以直接把 `main`/`exports` 指向 `.ts` 源文件，由应用侧的构建器
  （umi / Next.js）负责编译，不必每个包自己跑一遍构建；Node 端（music-api）引用的包
  才需要考虑预编译或用 tsx 之类运行。
