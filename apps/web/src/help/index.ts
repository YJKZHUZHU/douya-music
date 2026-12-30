/** @format */

import store from "./localStorage"
import dayjs from "dayjs"
import calendar from "dayjs/plugin/calendar"
import {IAllPlayRecordItem} from "@/store/user"
import {PlayerModeEnum} from "@/store/player"
import {
  chunkArray,
  createRandomId,
  formatCommentNumber,
  formatName,
  formatSeconds,
  generateIndex,
  itemInfo,
  removeRepeat,
  tranNumber
} from "@douya/utils"
import type {ArInterface} from "@douya/utils"

dayjs.extend(calendar)

// 与 mobile 共享的通用纯函数已抽到 @douya/utils，类里的静态字段只是转发，
// 全仓 `Utils.xxx` 的调用形态保持不变
export type {ArInterface, CatListItemInterface, CatListInterface} from "@douya/utils"

interface PlayRecordItem {
  name?: string
  ar?: ArInterface[]
  time?: number
  id?: number
  [propName: string]: any
}

class Utils {
  static tranNumber = tranNumber
  static formatSeconds = formatSeconds
  static generateIndex = generateIndex
  static createRandomId = createRandomId
  static itemInfo = itemInfo
  static formatName = formatName
  static removeRepeat = removeRepeat
  static formatCommentNumber = formatCommentNumber
  static chunkArray = chunkArray

  static setTheme(theme: string) {
    store.setStorage("theme", theme)
    this.createTheme(theme)
  }

  static getTheme() {
    const theme: any = store.getStorage("theme")
    this.createTheme(theme)
  }

  static createTheme(theme: string) {
    // let styleLink: any = document.getElementById('theme')
    let body = document.getElementsByTagName("body")[0]
    body.className = `body-wrap-${theme}` // 切换自定义组件的主题
    // if (styleLink) {//假如存在id为theme 的link标签，直接修改其href
    //   // styleLink.href = `/theme/${theme}.css`  // 切换 antd 组件主题
    //   // styleLink = document.createElement('link')
    //   // styleLink.type = 'text/css'
    //   // styleLink.rel = 'stylesheet'
    //   // styleLink.id = 'theme'
    //   // styleLink.href = `/theme/${theme}.css`  // 切换 antd 组件主题
    //   // body.className = `body-wrap-${theme}`  // 切换自定义组件的主题
    // }
    // document.body.append(styleLink)
  }

  //评论时间格式化
  static commentFormatTime(time: any) {
    return dayjs(time).calendar(dayjs(), {
      sameDay: "HH:MM",
      // nextDay: "[明天]",
      // nextWeek: "dddd",
      lastDay: "[昨天] HH:MM",
      lastWeek: "[上个] dddd HH:MM",
      sameElse: "YYYY-MM-DD HH:MM"
    })
  }

  //播放列表

  static formatPlayRecord(data: PlayRecordItem[]) {
    return data?.map((item) => {
      return {
        title: item.name,
        singer: Utils.formatName(item.ar as object[]),
        time: Utils.formatSeconds(item.dt),
        id: item.id
      }
    })
  }

  static formatAllRecord(record: IAllPlayRecordItem[]) {
    return record.map(({song, playCount, score}) => {
      return {
        playCount,
        score,
        ...song
      }
    })
  }

  static findIndex(source: any[], target: number | string, playMode: PlayerModeEnum) {
    let result = -1
    const index = source.findIndex((item) => item.id === target)
    const arr = [...new Array(source.length).keys()].filter((item) => item !== index)
    if (playMode === PlayerModeEnum.random) {
      // 随机播放,只有一首时播放当前歌曲
      // 原写法 Math.random() * arr.length - 1 因运算符优先级会多减 1，
      // 再经 parseInt 截断后索引偏移、且可能取到 undefined
      result = source.length === 1 ? 0 : arr[Math.floor(Math.random() * arr.length)]
    } else {
      // 顺序 / 列表循环 / 单曲循环都按列表顺序定位。
      // 原实现只认 order，listCycle 与 cycle 落到 -1，调用方兜底成 list[0]，
      // 表现为这两种模式下点上下首永远跳回第一首。
      // 单曲循环只影响播完后的自动续播，不影响手动切歌。
      result = index
    }
    return result
  }
}

export {generateNumber, removeNewlines, formatCatList} from "@douya/utils"

export default Utils
