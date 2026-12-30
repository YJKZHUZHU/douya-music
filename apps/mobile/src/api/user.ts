import { IAccountInfo, IUserInfo, IVipInfo } from "@/store/user"
import { service, IResp,cacheService } from "./index"
import type { IAnonimousResp, ILoginRes } from "@douya/types"

enum FetchEnum {
  loginByEmail = "/login",
  loginByPhone = "/login/cellphone",
  loginStatus = "/login/status",
  userDetail = "/user/detail",
  accountDetail = "/user/account",
  anonimous = "/register/anonimous",
  logout = "/logout",
  vipGrowthpoint = "/vip/growthpoint",
  userLevel = "/user/level",
}

interface IloginByEmailParams {
  email: string
  password?: string
  timestamp?: number
  /** md5 加密后的密码,传入后 password 将失效 */
  md5_password?: string
}

export const loginByEmail = (data: IloginByEmailParams) => {
  return service.post<IloginByEmailParams, IResp<any>>(FetchEnum.loginByEmail, data)
}

interface IloginByPhoneParams {
  phone: string
  password?: string
  /** md5 加密后的密码,传入后 password 将失效 */
  md5_password?: string
}
export const loginByPhone = (data: IloginByPhoneParams) => {
  return service.post(FetchEnum.loginByPhone, data)
}

export const loginStatus = () => {
  return cacheService.post<unknown, IResp<ILoginRes>>(FetchEnum.loginStatus)
}

export const userDetail = (data: { uid: string }) => {
  return service.post<unknown, IResp<IUserInfo>>(FetchEnum.userDetail, data)
}

export const accountDetail = () => {
  return service.post<unknown, IResp<IAccountInfo>>(FetchEnum.accountDetail)
}

/** 游客登录 */
export const anonimous = () => {
  return service.post<unknown, IResp<IAnonimousResp>>(FetchEnum.anonimous)
}

/** 退出登录 */
export const logout = () => {
  return service.post<unknown, IResp<any>>(FetchEnum.logout)
}

export const vipGrowthpoint = () => {
  return service.post<unknown, IResp<IVipInfo>>(FetchEnum.vipGrowthpoint)
}

export const userLevel = () => {
  return service.post<unknown, IResp<IVipInfo>>(FetchEnum.userLevel)
}
