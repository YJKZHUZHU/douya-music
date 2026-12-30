// 展示格式化类纯函数（原 web help/index.ts 的 Utils 静态方法与独立导出）。

export interface ArInterface {
  alias?: any[]
  id?: number | string
  name?: string
  tns?: any[]
  [propsName: string]: any
}

export interface CatListItemInterface {
  activity: boolean
  category: number
  hot: boolean
  imgId: number
  imgUrl: any
  name: string
  resourceCount: number
  resourceType: number
  type: number
  [props: string]: any
}

export interface CatListInterface {
  name: string
  list: CatListItemInterface[]
}

/** 毫秒 -> mm:ss（超一小时带小时位），无效值返回 00:00 */
export function formatSeconds(ms: number) {
  if (!ms) return "00:00"
  const totalSeconds = Math.floor(ms / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const pad = (num: number) => num.toString().padStart(2, "0")

  const result = [hours, minutes, seconds]
    .filter((item, index) => {
      if (index === 0 && item === 0) return false
      return true
    })
    .map((item) => pad(item))

  return result.join(":") || "00:00"
}

/** 序号补零：0 -> 01，9 -> 10 */
export function generateIndex(index: number) {
  if (index < 9) {
    return `0${index + 1}`
  }
  return index + 1
}

/** 歌手序列化：['华晨宇','张杰'] -> 华晨宇/张杰 */
export function formatName(name: ArInterface[], link = "/", target = "name") {
  return name
    ?.map((item) => {
      return item[target]
    })
    .join(link)
}

/** 数组对象去重（按 target 字段，保留首个） */
export function removeRepeat(source: any[], target: string) {
  let hash: any = {}
  return source.reduce(function (memo, item) {
    hash[item[target]] ? "" : (hash[item[target]] = true && memo.push(item))
    return memo
  }, [])
}

/** 数组按 chunkSize 切块：[{key: 0, list: [...]}, ...] */
export function chunkArray<T>(array: T[], chunkSize: number) {
  let chunks = []
  for (let i = 0; i < array.length; i += chunkSize) {
    chunks.push({key: i, list: array.slice(i, i + chunkSize)})
  }
  return chunks
}

/** 去掉字符串里的换行符 */
export function removeNewlines(str: string): string {
  return str.replace(/[\r\n]/g, "")
}

/** 歌单分类分组：按 category 把子项归到对应分类名下 */
export const formatCatList = (sub: CatListItemInterface[], categories: any): CatListInterface[] => {
  let result: CatListInterface[] = []
  Object.keys(categories).forEach((item) => {
    result.push({
      name: categories[item],
      list: sub.filter((items) => +items.category === +item)
    })
  })
  return result
}

/** 字节数格式化：B / KB / MB（原 web help/cache.ts 的 formatBytes） */
export const formatBytes = (n: number): string => {
  if (!n || n <= 0) return "0 B"
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / 1024 / 1024).toFixed(2)} MB`
}
