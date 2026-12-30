/** @format */

import {create} from "zustand"
import {persist, createJSONStorage, devtools} from "zustand/middleware"
import {useShallow} from "zustand/react/shallow"
import {banner, recommendResource, newSong, privateContent, mv} from "@/api/personalRecommendation"
import {EnumLocalStorage, getItem} from "@/help/cache"

// 会话内缓存 TTL：5 分钟内复用已拉取数据，避免路由往返全量重拉
const FETCH_TTL = 5 * 60 * 1000
// 上次成功拉取时的登录账号：切换账号后 TTL 失效，强制重拉（不持久化）
let lastFetchedUid: string | null = null

export enum EnumTargetType {
  /** 新碟收发 */
  dvd = 10,
  /** 热歌推荐，新歌首发 */
  song = 1,
  /** 歌单推荐 */
  playList = 1000
}

// Banner / 推荐歌单类型已抽到 @douya/types（与 mobile 共享一份），
// 这里 re-export 保持原有导入路径不变
export type { Banner as BannerItem, RecommendItem as IRecommendItem } from "@douya/types"
import type { Banner as BannerItem, RecommendItem as IRecommendItem } from "@douya/types"

interface Song {
  name: string // 歌曲名称
  id: number // 歌曲ID
  position: number // 歌曲在专辑中的位置
  alias: string[] // 歌曲别名列表
  status: number // 歌曲状态
  fee: number // 歌曲费用等级
  copyrightId: number // 版权ID
  disc: string // 唱片标识
  no: number // 歌曲编号
  artists: Artist[] // 艺术家列表
  album: Album // 专辑信息
  starred: boolean // 是否收藏
  popularity: number // 歌曲热度
  score: number // 歌曲评分
  starredNum: number // 收藏数量
  duration: number // 歌曲时长，单位为毫秒
  playedNum: number // 播放次数
  dayPlays: number // 日播放次数
  hearTime: number // 听歌时长，单位为毫秒
  // 高品质音乐信息
  sqMusic: MusicInfo
  hrMusic: MusicInfo
  ringtone: string // 铃声
  crbt: any // 高音质信息，具体类型未知
  audition: any // 试听信息，具体类型未知
  copyFrom: string // 复制来源
  commentThreadId: string // 评论线程ID
  rtUrl: string | null // 相关URL
  ftype: number // 文件类型
  rtUrls: string[] // 相关URL列表
  copyright: number // 版权信息
  transName: string | null // 翻译名称
  sign: string | null // 签名
  mark: number // 标记
  originCoverType: number // 原始封面类型
  single: number // 是否单曲
  noCopyrightRcmd: any // 无版权推荐信息，具体类型未知
  hMusic: MusicInfo // 高品质音乐信息
  mMusic: MusicInfo // 中品质音乐信息
  lMusic: MusicInfo // 低品质音乐信息
  bMusic: MusicInfo // 最低品质音乐信息
  mvid: number // 音乐视频ID
  rtype: number // 推荐类型
  rurl: string | null // 推荐URL
  mp3Url: string | null // MP3 URL
  privilege: Privilege // 权限信息
}

interface Artist {
  name: string // 艺术家名称
  id: number // 艺术家ID
  picId: number // 艺术家图片ID
  img1v1Id: number // 艺术家1v1图片ID
  briefDesc: string // 简介
  picUrl: string // 艺术家图片URL
  img1v1Url: string // 艺术家1v1图片URL
  albumSize: number // 专辑数量
  alias: string[] // 别名列表
  trans: string // 转换
  musicSize: number // 音乐数量
  topicPerson: number // 主题人物数量
}

interface Album {
  name: string // 专辑名称
  id: number // 专辑ID
  type: string // 专辑类型
  size: number // 专辑中的歌曲数量
  picId: number // 专辑图片ID
  blurPicUrl: string // 专辑模糊图片URL
  companyId: number // 公司ID
  pic: number // 专辑图片
  picUrl: string // 专辑图片URL
  publishTime: number // 发布时间戳
  description: string // 描述
  tags: string // 标签
  company: string // 公司
  briefDesc: string // 简介
  artist: Artist // 艺术家信息
  songs: Song[] // 专辑中的歌曲列表
  alias: string[] // 别名列表
  status: number // 状态
  copyrightId: number // 版权ID
  commentThreadId: string // 评论线程ID
  artists: Artist[] // 艺术家列表
  subType: string // 子类型
  transName: string | null // 翻译名称
  onSale: boolean // 是否在售
  mark: number // 标记
  gapless: number // 无缝播放
  picId_str: string // 专辑图片ID的字符串形式
}

interface MusicInfo {
  name: string | null // 音乐名称
  id: number // 音乐ID
  size: number // 文件大小，单位为字节
  extension: string // 文件扩展名
  sr: number // 采样率
  dfsId: number // 云音乐ID
  bitrate: number // 比特率
  playTime: number // 播放时长，单位为毫秒
  volumeDelta: number // 音量差
}

interface Privilege {
  id: number // 特权ID
  fee: number // 费用等级
  payed: number // 是否已付费
  st: number // 状态
  pl: number // 高品质播放特权
  dl: number // 高品质下载特权
  sp: number // 单曲特权
  cp: number // 版权特权
  subp: number // 订阅特权
  cs: boolean // 是否可以免费试听
  maxbr: number // 最高比特率
  fl: number // 文件品质
  toast: boolean // 是否有toast提示
  flag: number // 标记
  preSell: boolean // 是否预售
  playMaxbr: number // 播放最高比特率
  downloadMaxbr: number // 下载最高比特率
  maxBrLevel: string // 最高比特率等级
  playMaxBrLevel: string // 播放最高比特率等级
  downloadMaxBrLevel: string // 下载最高比特率等级
  plLevel: string // 播放品质等级
  dlLevel: string // 下载品质等级
  flLevel: string // 文件品质等级
  rscl: any // 相关推荐，具体类型未知
  freeTrialPrivilege: {
    resConsumable: boolean // 资源是否可消耗
    userConsumable: boolean // 用户是否可消耗
    listenType: any // 试听类型，具体类型未知
    cannotListenReason: any // 不可试听原因，具体类型未知
    playReason: any // 播放原因，具体类型未知
  }
  rightSource: number // 权限来源
  chargeInfoList: {
    rate: number // 比特率
    chargeUrl: string | null // 收费URL
    chargeMessage: string | null // 收费信息
    chargeType: number // 收费类型
  }[]
}

export interface INewSongItem {
  id: number // 歌单ID
  type: number // 歌单类型
  name: string // 歌单名称
  copywriter: string | null // 歌单文案
  picUrl: string // 歌单封面图片URL
  canDislike: boolean // 是否可以不喜欢
  trackNumberUpdateTime: number | null // 音轨数量更新时间戳
  song: Song // 歌曲信息
  alg: string // 推荐算法标识
}

export interface IPrivateContentItem {
  // 媒体内容的ID
  id: number
  // 媒体内容的URL，空字符串表示没有链接
  url: string
  // 媒体内容的图片URL
  picUrl: string
  // 媒体内容的小图片URL
  sPicUrl: string
  // 媒体内容的类型，数字5可能表示特定的内容类型
  type: number
  // 媒体内容的文案描述
  copywriter: string
  // 媒体内容的名称
  name: string
  // 推荐算法标识，如"featured"可能表示特色推荐
  alg: string
  videoId: number
}

export interface IMvItem {
  id: number // 曲目ID
  type: number // 曲目类型，数字5可能表示特定的曲目类型
  name: string // 曲目名称
  copywriter: string // 编辑推荐语
  picUrl: string // 曲目封面图片URL
  canDislike: boolean // 是否允许不喜欢此曲目
  trackNumberUpdateTime: null | number // 音轨编号更新时间戳，可能为null
  duration: number // 曲目时长，单位为毫秒
  playCount: number // 播放次数
  subed: boolean // 是否已订阅
  artists: {
    id: number // 艺人ID
    name: string // 艺人名称
  }[] // 艺术家信息列表
  artistName: string // 艺术家名称
  artistId: number // 艺术家ID
  alg: string // 推荐算法标识，如"featured"表示特色推荐
}

interface Props {
  loading: boolean
  banner: BannerItem[]
  bannerLoading: boolean
  recommendResource: IRecommendItem[]
  recommendResourceLoading: boolean
  privateContent: IPrivateContentItem[]
  privateContentLoading: boolean
  newSong: INewSongItem[]
  newSongLoading: boolean
  mv: IMvItem[]
  mvLoading: boolean
  // 最近成功拉取时间戳，用于会话内 TTL（不持久化）
  lastFetchedAt: number
}

interface Actions {
  init: (force?: boolean) => void
  getBanner: () => Promise<boolean>
  getRecommendResource: () => Promise<boolean>
  getNewsong: () => Promise<boolean>
  getPrivateContent: () => Promise<boolean>
  getMv: () => Promise<boolean>
}

const initialState = {
  loading: false,
  banner: [],
  bannerLoading: false,
  recommendResource: [],
  recommendResourceLoading: false,
  privateContent: [],
  privateContentLoading: false,
  newSong: [],
  newSongLoading: false,
  mv: [],
  mvLoading: false,
  lastFetchedAt: 0
}

export const usePersonalRecommendation = create<Props & Actions>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,
        getBanner: async () => {
          try {
            set({bannerLoading: true}, false, "bannerLoading")
            const res = await banner()
            set(
              {bannerLoading: false, banner: res.success ? res.data.banners : []},
              false,
              "更新banner"
            )
            return true
          } catch (error) {
            console.log("error", error)
            set({bannerLoading: false}, false, "bannerLoading")
            return false
          }
        },
        getRecommendResource: async () => {
          try {
            set({recommendResourceLoading: true}, false, "recommendResourceLoading")
            const res = await recommendResource()
            set(
              {
                recommendResourceLoading: false,
                recommendResource: res.success ? res.data.recommend : []
              },
              false,
              "获取推荐歌单"
            )
            return true
          } catch (error) {
            console.log("error", error)
            set({recommendResourceLoading: false}, false, "recommendResourceLoading")
            return false
          }
        },
        getNewsong: async () => {
          try {
            set({newSongLoading: true}, false, "newSongLoading")
            const res = await newSong({limit: 10})
            set(
              {newSongLoading: false, newSong: res.success ? res.data.result : []},
              false,
              "获取最新音乐"
            )

            return true
          } catch (error) {
            console.log("error", error)
            set({newSongLoading: false}, false, "newSongLoading")
            return false
          }
        },
        getPrivateContent: async () => {
          try {
            set({privateContentLoading: true}, false, "privateContentLoading")
            const res = await privateContent()
            set(
              {privateContentLoading: false, privateContent: res.success ? res.data.result : []},
              false,
              "获取独家放送"
            )
            return true
          } catch (error) {
            console.log("error", error)
            set({privateContentLoading: false}, false, "privateContentLoading")
            return false
          }
        },
        getMv: async () => {
          try {
            set({mvLoading: true}, false, "mvLoading")
            const res = await mv()
            set({mvLoading: false, mv: res.success ? res.data.result : []}, false, "获取推荐MV")

            return true
          } catch (error) {
            console.log("error", error)
            set({mvLoading: false}, false, "mvLoading")
            return false
          }
        },
        init: async (force = false) => {
          // 账号切换防护：TTL 只对同一账号生效。已登录 A 时直接经登录页登录 B（SPA 跳转、
          // 无刷新），内存里仍是 A 的推荐数据，必须强制重拉
          const uid = (getItem(EnumLocalStorage.userId) as string) ?? ""
          // 时间戳只在全部成功后写入，lastFetchedAt > 0 即代表会话内已有可用数据
          if (
            !force &&
            uid === lastFetchedUid &&
            get().lastFetchedAt &&
            Date.now() - get().lastFetchedAt < FETCH_TTL
          )
            return
          try {
            set({loading: true}, false, "loading")
            // 原来 5 个 await 串行，首屏 TTI = 5 个 RTT 之和；
            // 各 getter 内部已自带 try/catch，这里并发不会互相拖垮
            const results = await Promise.all([
              get().getBanner(),
              get().getRecommendResource(),
              get().getNewsong(),
              get().getPrivateContent(),
              get().getMv()
            ])
            // 全部成功才更新时间戳，失败下次 init 仍会重试
            if (results.every(Boolean)) {
              lastFetchedUid = uid
              set({lastFetchedAt: Date.now()})
            }
            set({loading: false}, false, "loading")
          } catch (error) {
            set({loading: false}, false, "loading")
            console.log("error", error)
          }
        }
      }),
      {
        name: "personalRecommendationStore",
        storage: createJSONStorage(() => localStorage),
        // 首页有 6 块数据 + 6 个 loading 标记，只持久化数据部分
        partialize: (state) => ({
          banner: state.banner,
          recommendResource: state.recommendResource,
          privateContent: state.privateContent,
          newSong: state.newSong,
          mv: state.mv
        })
      }
    ),
    {
      name: "personalRecommendationStore"
    }
  )
)

export const useInit = () => usePersonalRecommendation((state) => state.init)

export const useCarouseData = () => usePersonalRecommendation((state) => state.banner)

export const useCarouseLoading = () => usePersonalRecommendation((state) => state.bannerLoading)

export const useRecommendResource = () =>
  usePersonalRecommendation((state) => state.recommendResource)

export const useRecommendResourceLoading = () =>
  usePersonalRecommendation((state) => state.recommendResourceLoading)

export const useNewSong = () =>
  usePersonalRecommendation(useShallow((state) => state.newSong.slice(0, 5)))
export const useNewSongLoading = () => usePersonalRecommendation((state) => state.newSongLoading)

export const usePrivateContent = () => usePersonalRecommendation((state) => state.privateContent)
export const usePrivateContentLoading = () =>
  usePersonalRecommendation((state) => state.privateContentLoading)

export const useMV = () => usePersonalRecommendation((state) => state.mv)
export const useMVLoading = () => usePersonalRecommendation((state) => state.mvLoading)
