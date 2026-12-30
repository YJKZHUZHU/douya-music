// 登录态相关接口的返回类型。
// 原 web src/api/user.ts:35-57 与 mobile src/api/user.ts:38-60 各一份逐字相同的
// 局部定义，收敛到这里。

import type { AccountData, ProfileData } from "./user"

export interface ILoginRes {
  code: number // 状态码
  account: AccountData // 账户信息
  profile: ProfileData // 用户资料信息
}

export interface IAnonimousResp {
  cookie: string
  createTime: number
  userId: number
}
