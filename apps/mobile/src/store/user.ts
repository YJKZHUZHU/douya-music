import { create } from "zustand"
import { devtools } from "zustand/middleware"
import type { IAccountInfo, IUserInfo, IVipInfo } from "@douya/types"

// 用户领域类型已抽到 @douya/types（与 web 共享一份），
// 这里 re-export 保持原有 "@/store/user" 的导入路径不变
export type {
  AccountData,
  IAccountInfo,
  IUserInfo,
  IVipInfo,
  LevelCard,
  ProfileData,
  UserLevel
} from "@douya/types"

interface Props {
  accountInfo: Partial<IAccountInfo> // 账号信息
  userInfo: Partial<IUserInfo> // 用户信息
  vipInfo: Partial<IVipInfo>
}

interface Actions {
  setAccountInfo: (accountInfo: IAccountInfo) => void
  setUserInfo: (userInfo: IUserInfo) => void
  setVipInfo: (userInfo: IVipInfo) => void
}

const initialState: Props = {
  accountInfo: {},
  userInfo: {},
  vipInfo: {},
}

export const useUserStore = create<Props & Actions>()(
  devtools(
    (set) => ({
      ...initialState,
      setAccountInfo: (accountInfo) => set({ accountInfo }, false, "设置账户信息"),
      setUserInfo: (userInfo) => set({ userInfo }, false, "设置用户信息"),
      setVipInfo: (vipInfo) => set({ vipInfo }, false, "设置vip信息"),
    }),
    {
      name: "userStore",
    }
  )
)


export const useAvatarUrl = () => useUserStore((state) => state.accountInfo.profile?.avatarUrl)

export const useIsVip = () => useUserStore((state) => !!state.accountInfo.profile?.vipType)

export const useVipLevel = () => useUserStore((state) => state.vipInfo.userLevel?.level)

export const useLevel = () => useUserStore((state) => state.userInfo?.level)

export const useFollows = () => useUserStore((state) => state.userInfo.profile?.follows)

export const useFolloweds = () => useUserStore((state) => state.userInfo.profile?.followeds)
