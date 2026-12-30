/** @format */

import {create} from "zustand"
import {createJSONStorage, devtools, persist} from "zustand/middleware"
import {useShallow} from "zustand/react/shallow"
import {userPlaylist, userRecord, userSubcount} from "@/api/user"
import {EnumLocalStorage, getItem} from "@/help/cache"
import type {
  IAccountInfo,
  IAllPlayRecordItem,
  ISongListItem,
  ISubCountInfo,
  IUserInfo,
  IVipInfo
} from "@douya/types"

// 用户/歌单等领域类型已抽到 @douya/types（与 mobile 共享一份），
// 这里 re-export 保持原有 "@/store/user" 的导入路径不变
export type {
  AccountData,
  IAccountInfo,
  IAllPlayRecordItem,
  ISongListItem,
  ISubCountInfo,
  IUserInfo,
  IUserItem,
  IVipInfo,
  LevelCard,
  ProfileData,
  UserLevel
} from "@douya/types"

interface Props {
  accountInfo: Partial<IAccountInfo> // 账号信息
  userInfo: Partial<IUserInfo> // 用户信息
  vipInfo: Partial<IVipInfo>
  songList: ISongListItem[] // 用户歌单
  allPlayRecord: IAllPlayRecordItem[] // 播放记录
  playRecordLoading: boolean
  isSignIn: boolean
  subCountInfo: Partial<ISubCountInfo>
  songListLoading: boolean
}

interface Actions {
  setAccountInfo: (accountInfo: IAccountInfo) => void
  setUserInfo: (userInfo: IUserInfo) => void
  setVipInfo: (vipInfo: IVipInfo) => void
  getSongList: (userId: number) => void
  setAllPlayRecord: () => void
  setIsSignIn: (signIn: boolean) => void
  setSubCountInfo: () => void
}

const initialState: Props = {
  accountInfo: {},
  userInfo: {},
  vipInfo: {},
  songList: [],
  songListLoading: false,
  allPlayRecord: [],
  playRecordLoading: false,
  isSignIn: false,
  subCountInfo: {}
}

export const useUserStore = create<Props & Actions>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,
        setAccountInfo: (accountInfo) => set({accountInfo}, false, "设置账户信息"),
        setUserInfo: (userInfo) => {
          set({userInfo, isSignIn: userInfo.pcSign}, false, "设置用户信息")
        },
        setVipInfo: (vipInfo) => set({vipInfo}, false, "设置vip信息"),
        getSongList: async (userId) => {
          try {
            get().songList.length === 0 && set({songListLoading: true}, false, "Loading...")
            const res = await userPlaylist({uid: String(userId)})
            set({songListLoading: false, songList: res.data.playlist}, false, "设置用户歌单信息")
          } catch (error) {
            set({songListLoading: false}, false, "Loading...")
            console.log("error", error)
          }
        },
        setAllPlayRecord: async () => {
          try {
            set({playRecordLoading: true}, false, "Loading...")
            const uid = getItem(EnumLocalStorage.userId) as string
            if (!uid) return
            const res = await userRecord({uid, type: 0})
            console.log("===播放列表获取成功===")
            set({allPlayRecord: res.data.allData}, false, "获取播放列表")
            set({playRecordLoading: false}, false, "Loading...")
          } catch (error) {
            console.log("error", error)
          }
        },
        setIsSignIn: (signIn) => {
          set({isSignIn: signIn}, false, "设置是否签到")
        },
        setSubCountInfo: async () => {
          try {
            const res = await userSubcount()
            set({subCountInfo: res.data}, false, "获取用户信息 , 歌单，收藏，mv, dj 数量")
          } catch (error) {
            console.log("error", error)
          }
        }
      }),
      {
        name: "userStore",
        storage: createJSONStorage(() => localStorage),
        // 只持久化数据，playRecordLoading / songListLoading 属于瞬时态
        partialize: (state) => ({
          accountInfo: state.accountInfo,
          userInfo: state.userInfo,
          vipInfo: state.vipInfo,
          songList: state.songList,
          allPlayRecord: state.allPlayRecord,
          isSignIn: state.isSignIn,
          subCountInfo: state.subCountInfo
        })
      }
    ),
    {
      name: "userStore"
    }
  )
)

export const useUserInfo = () => useUserStore((state) => state.userInfo)

export const useVipInfo = () => useUserStore((state) => state.vipInfo)

export const useAvatarUrl = () => useUserStore((state) => state.accountInfo.profile?.avatarUrl)

export const useIsVip = () => useUserStore((state) => !!state.accountInfo.profile?.vipType)

export const useVipLevel = () => useUserStore((state) => state.vipInfo.userLevel?.level)

export const useLevel = () => useUserStore((state) => state.userInfo?.level)

export const useFollows = () => useUserStore((state) => state.userInfo.profile?.follows)

export const useEventCount = () => useUserStore((state) => state.userInfo.profile?.eventCount)

export const useFolloweds = () => useUserStore((state) => state.userInfo.profile?.followeds)

export const useFollowed = () => useUserStore((state) => state.userInfo.profile?.followed)

// 是否签到
export const useIsSignIn = () => useUserStore((state) => state.isSignIn)

export const useSetIsSignIn = () => useUserStore((state) => state.setIsSignIn)

export const useGetSongList = () => useUserStore((state) => state.getSongList)

export const useSongListLoading = () => useUserStore((state) => state.songListLoading)

// 用户创建的歌单
export const useCreatorSongList = () =>
  useUserStore(
    useShallow((state) => state.songList?.filter((item) => !item.subscribed) ?? [])
  )

// 用户收藏的歌单
export const useFavoriteSongList = () =>
  useUserStore(useShallow((state) => state.songList?.filter((item) => item.subscribed) ?? []))

export const useAllPlayRecord = () => useUserStore((state) => state.allPlayRecord)

export const useSetAllPlayRecord = () => useUserStore((state) => state.setAllPlayRecord)

export const usePlayRecordLoading = () => useUserStore((state) => state.playRecordLoading)

export const useSubCountInfo = () => useUserStore((state) => state.subCountInfo)

export const useSetSubCountInfo = () => useUserStore((state) => state.setSubCountInfo)
