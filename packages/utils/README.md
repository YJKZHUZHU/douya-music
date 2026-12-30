# @douya/utils

web / mobile 共享的纯函数工具，**零运行时依赖**（只用 JS 标准库）。源码是 TS，
由应用侧构建器（umi / Next.js）编译，因此：

- mobile：`next.config.js` 的 `transpilePackages` 必须包含 `"@douya/utils"`
- web：`.umirc.ts` 的 `extraBabelIncludes` 必须包含 `"@douya/utils"`

## 内容与来源

| 模块 | 导出 | 来源 |
| --- | --- | --- |
| `number.ts` | `tranNumber` / `randomNumber` / `generateNumber` / `createRandomId` / `formatCommentNumber` | web `Utils` 静态方法 ≡ mobile `utils/tranNumber.ts`（逐字相同）；随机数家族两端各一份，已合并 |
| `format.ts` | `formatSeconds` / `formatName` / `generateIndex` / `removeRepeat` / `chunkArray` / `formatBytes` / `removeNewlines` / `formatCatList` 及配套类型 | web `help/index.ts`、`help/cache.ts` 的 `formatBytes` |
| `json.ts` | `itemInfo`（WeakMap 缓存的动态正文 JSON 解析） | web `help/index.ts` |
| `img.ts` | `compressImg`（网易云 CDN `?param=WxH`） | web `help/img.ts`；mobile VideoCard 原先手写同款字符串 |
| `color.ts` | `pickCoverColors` / `rgba` | web `help/colorPick.ts`（纯像素算法，无 DOM） |
| `lyric.ts` | LRC / YRC 歌词解析全套 | web `help/lyric.ts`（零 DOM 依赖，mobile 接入歌词时可直接用） |
| `component.ts` | `attachPropertiesToComponent` | mobile `utils/attachPropertiesToComponent.ts` |
| `placeholder.ts` | `rgbDataURL`（1x1 纯色 GIF 占位） | mobile `utils/rgbDataURL.ts` |
| `email.ts` | `validateEmail` | mobile `utils/validateEmail.ts` |

## 有意没下沉的

- web `Utils.setTheme/getTheme/createTheme`（操作 `document.body`，主题专属）
- web `Utils.commentFormatTime`（依赖 dayjs calendar 插件）
- web `Utils.findIndex`（依赖 `store/player` 的 `PlayerModeEnum`）
- web `Utils.formatPlayRecord/formatAllRecord`（绑 web 播放记录展示）
- mobile `utils/rem.ts`（37.5 设计稿假设）、`utils/env.ts`（Next 构建期环境变量）、
  `utils/image.ts`（blurhash 依赖 + canvas）、`utils/cache.ts` / `utils/refreshLogin.ts`
  （留给下一阶段 `@douya/auth`）
