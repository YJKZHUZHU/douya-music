/** @format */

import {request} from "@umijs/max"
import type {IResp} from "@douya/types"

// IResp 已抽到 @douya/types（与 mobile 共享一份），这里 re-export 保持原导入路径不变
export type {IResp}

export const service = <T = any>(
  url: string,
  data?: Record<string, any>,
  cache: boolean = false,
  headers?: {format?: boolean; [props: string]: any}
) => {
  return request<IResp<T>>(url, {
    data: {
      ...data,
      cache
    },
    method: "post",
    headers: {format: true, ...headers}
  })
}
