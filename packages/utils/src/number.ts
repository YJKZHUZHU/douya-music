// 数字类纯函数。
// tranNumber 原是 web help/index.ts 与 mobile utils/tranNumber.ts 各一份完全相同的实现；
// randomNumber / generateNumber / createRandomId 是两端各自手写的随机数家族，合并到这里。

/** 数字转中文单位：100000 -> 10万，100000000 -> 1亿 */
export function tranNumber(num: number | undefined, point: number = 2) {
  if (!num) return num
  // 将数字转换为字符串,然后通过split方法用.分隔,取到第0个
  const numStr = num?.toString().split(".")[0]
  if (numStr?.length < 6) {
    // 判断数字有多长,如果小于6,,表示10万以内的数字,让其直接显示
    return numStr
  } else if (numStr.length >= 6 && numStr.length <= 8) {
    // 如果数字大于6位,小于8位,让其数字后面加单位万
    // const decimal = numStr.substring(numStr.length - 4, numStr.length - 4 + point)
    // 由千位,百位组成的一个数字
    return parseInt(String(num / 10000), 10) + "万"
    // return parseFloat(parseInt((String(num / 10000)), 10) + '.' + decimal) + '万'
  } else if (numStr.length > 8) {
    // 如果数字大于8位,让其数字后面加单位亿
    const decimal = numStr.substring(numStr.length - 8, numStr.length - 8 + point)
    return parseFloat(parseInt(String(num / 100000000), 10) + "." + decimal) + "亿"
  }
}

/**
 * @desc 生成随机整数
 * @param min 起始值
 * @param max 终止值
 * @returns
 */
export function randomNumber(min: number, max: number) {
  min = Math.ceil(min)
  max = Math.floor(max)
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/** 生成 [0, length) 区间的随机整数 */
export function generateNumber(length: number) {
  if (length <= 0) return 0
  return Math.floor(Math.random() * length)
}

/** 生成随机不重复ID */
export function createRandomId() {
  return (
    (Math.random() * 10000000).toString(16).substr(0, 4) +
    "-" +
    new Date().getTime() +
    "-" +
    Math.random().toString().substr(2, 5)
  )
}

/** 评论数格式化：999 以内原样，1 万以上 xw+，其余 999+ */
export function formatCommentNumber(commentNumber: number): string | number {
  if (commentNumber < 999) return commentNumber
  if (commentNumber >= 100000) return "10w+"
  // 原来 1000~100000 全部落到最后的 "999+"，1 万条评论也显示 999+
  if (commentNumber >= 10000) return `${Math.floor(commentNumber / 10000)}w+`
  return "999+"
}
