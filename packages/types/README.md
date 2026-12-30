# @douya/types

web / mobile 共享的领域类型与接口返回类型。**只含 `type`/`interface`，没有任何运行时产物**，
应用侧通过 `export type { ... } from "@douya/types"` 的方式 re-export，构建器会在编译期把
这些导入整个擦除，因此两个应用都不需要为本包配置 transpile。

> 以后如果要往包里加枚举 / 常量等运行时导出，需要同步：
> - mobile：`next.config.js` 的 `transpilePackages` 加 `"@douya/types"`
> - web：`.umirc.ts` 增加对应的 babel include 配置

## 内容

| 文件 | 内容 | 来源 |
| --- | --- | --- |
| `resp.ts` | `IResp` 接口信封 | web `help/server.ts` ≡ mobile `api/index.ts` |
| `user.ts` | 用户/账号/VIP 五件套 + `IAccountInfo` | web `store/user.ts` ≡ mobile `store/user.ts`（原两份逐字节一致） |
| `song.ts` | `Song` 及配套 `SongPrivilege`/`SongQuality`/`SongArtist`/`SongAlbum`、`IAllPlayRecordItem` | web `store/user.ts` |
| `playlist.ts` | `IUserItem`/`ISongListItem`/`ISubCountInfo` | web `store/user.ts` |
| `recommend.ts` | `RecommendItem`/`PlaylistCreator` | web `IRecommendItem` ≈ mobile `IResourceItem`（取宽版本并补 `backgroundUrl`） |
| `banner.ts` | `Banner` | web `BannerItem` ∪ mobile `IBanner`（取并集宽化） |
| `mv.ts` | `IMvUrlRes` | web `api/mv.ts` ≈ mobile `api/url.ts`（`r` 统一为 `number`） |
| `login.ts` | `ILoginRes`/`IAnonimousResp` | web `api/user.ts` ≡ mobile `api/user.ts` |

## 尚未合并的类型

- mobile `store/homePage.ts` / `api/home.ts` 的首页 block 页类型（`Block`/`IBannerInfo` 等，
  含 `EnumBlockCode` 运行时枚举），web 无对应，先留在 mobile。
- mobile `api/home.ts` 的每日推荐 `Song`（字段比 `song.ts` 的宽，含 `sq`/`hr`/`reason` 等），
  两份 `Song` 待统一后合并。
- web `types/playlistDetails.ts` 的 `Playlist`/`Track`/`Subscriber`（与 `ISongListItem` 同一
  NetEase 歌单对象的另一套手写命名），待统一后合并。
