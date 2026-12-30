/**
 * 网易云图片 CDN 的尺寸参数拼接（原 web help/img.ts）。
 * mobile 的 MusicVideo VideoCard 原先手写了同款 `?param=125y140` 字符串。
 *
 * @param url 图片URL
 * @param size 图片尺寸 [width,height]，false 表示不处理
 * @param multiple 倍数（web 默认 2 倍做 retina；已有精确尺寸时传 1）
 */
export function compressImg(
  url: string,
  size: [number, number] | false = false,
  multiple: number = 2
) {
  if (typeof size === "boolean") {
    return url
  }
  const [width, height] = size

  return `${url}?param=${parseInt(String(width * multiple))}y${parseInt(String(height * multiple))}`
}
