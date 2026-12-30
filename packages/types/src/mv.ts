// MV 播放地址（/mv/url 返回的 data）。
// web 原名 IMvUrlRes（src/api/mv.ts:25-38，r 用 BrlLevelEnum 枚举），
// mobile 原名 IMvUrlRes（src/api/url.ts:303-316，r 用 number）。这里统一为 number；
// web 侧枚举值本来就是数字，需要在枚举上下文使用时由调用点自行断言。

export interface IMvUrlRes {
  id: number // 资源ID
  url: string // 资源链接地址
  r: number // 资源分辨率（240/480/720/1080）
  size: number // 资源大小，单位字节
  md5: string // 资源MD5校验值，可能为空
  code: number // 子状态码，与外层code相同
  expi: number // 过期时间，单位秒
  fee: number // 费用，0表示免费
  mvFee: number // MV费用，0表示免费
  st: number // 状态码，0表示正常
  promotionVo: any | null // 推广信息，可能为空
  msg: string // 消息内容
}
