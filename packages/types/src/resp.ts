// 接口返回的统一信封。原先是 web src/help/server.ts 与 mobile src/api/index.ts
// 各自手写的一份逐字相同的定义，现收敛到这里，两端各自 re-export 保持原导入路径不变。

export interface IResp<T = Record<string, string>> {
  code: string
  message: string
  msg?: string
  success: boolean
  data: T
}
