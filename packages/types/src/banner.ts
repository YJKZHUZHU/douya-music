// 首页/个性化推荐 Banner（/banner 返回的 banners[] 条目）。
// web 原名 BannerItem（src/store/personalRecommendation.ts:23-76），
// mobile 原名 IBanner（src/api/home.ts:15-42）。两份手写定义有漂移，这里取并集宽化：
// - targetType 两端都是数字（web 用 EnumTargetType 枚举比较，数值可直接比较）
// - adid API 实际返回 string，web 旧类型写成 number，统一为 string | number | null
// - bannerBizType 只有 web 声明过、pic 只有 mobile 声明过，各设为可选/必有
// - monitor* / program / event / video / song 等 web 是 any | null、mobile 是 string | null，取 any | null

export interface Banner {
  // 图片URL
  imageUrl: string
  // 目标ID
  targetId: number
  // 广告ID，可以为null
  adid: string | number | null
  // 目标类型，例如1可能代表某种特定的目标类型
  targetType: number
  // 标题颜色，如"red"
  titleColor: string
  // 类型标题，如"新歌首发"
  typeTitle: string
  // 链接URL，可以为null
  url: string | null
  // 是否独家，false表示非独家
  exclusive: boolean
  // 监控印象，可以为null
  monitorImpress: any | null // 具体类型未知，需根据实际情况确定
  // 监控点击，可以为null
  monitorClick: any | null // 具体类型未知，需根据实际情况确定
  // 监控类型，可以为null
  monitorType: any | null // 具体类型未知，需根据实际情况确定
  // 监控印象列表，可以为null
  monitorImpressList: any | null // 具体类型未知，需根据实际情况确定
  // 监控点击列表，可以为null
  monitorClickList: any | null // 具体类型未知，需根据实际情况确定
  // 监控黑名单，可以为null
  monitorBlackList: any | null // 具体类型未知，需根据实际情况确定
  // 扩展监控信息，可以为null
  extMonitor: any | null // 具体类型未知，需根据实际情况确定
  // 扩展监控信息详情，可以为null
  extMonitorInfo: any | null // 具体类型未知，需根据实际情况确定
  // 广告来源，可以为null
  adSource: any | null // 具体类型未知，需根据实际情况确定
  // 广告位置，可以为null
  adLocation: any | null // 具体类型未知，需根据实际情况确定
  // 广告调度信息，可以为null
  adDispatchJson: any | null // 具体类型未知，需根据实际情况确定
  // 编码后的ID
  encodeId: string | null
  // 节目信息，可以为null
  program: any | null // 具体类型未知，需根据实际情况确定
  // 事件信息，可以为null
  event: any | null // 具体类型未知，需根据实际情况确定
  // 视频信息，可以为null
  video: any | null // 具体类型未知，需根据实际情况确定
  // 歌曲信息，可以为null
  song: any | null // 具体类型未知，需根据实际情况确定
  // 商业参数
  scm: string | null
  // 横幅业务类型（web 端旧类型里有，API 可能不返回）
  bannerBizType?: string
  // 图片地址（mobile 端在用，见 HomeBanner.tsx）
  pic: string
}
