// 动态/评论正文的 json 解析缓存（原 web help/index.ts 的 Utils.itemInfo）。
// rc-virtual-list 滚动时会对每个可见行反复调用渲染函数，原先直接 JSON.parse(item.json)
// 等于每帧重复解析同一份大对象；另外脏数据会让渲染期抛异常直接白屏。
// 用 WeakMap 按行对象缓存，随列表回收自动释放。

const jsonCache = new WeakMap<object, any>()

export function itemInfo<T = any>(item?: {json?: string}): T | null {
  if (!item) return null
  const hit = jsonCache.get(item)
  if (hit !== undefined) return hit
  let parsed: any = null
  try {
    parsed = item.json ? JSON.parse(item.json) : null
  } catch (error) {
    parsed = null
  }
  jsonCache.set(item, parsed)
  return parsed as T
}
