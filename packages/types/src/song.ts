// 歌曲（NetEase /api/song/detail、/user/record 等返回的 Song 对象）及其配套类型。
// 原先只有 web src/store/user.ts:373-474 一份（内部使用），现挪到共享包。
// 注意：mobile src/api/home.ts 里还有一份字段更宽的每日推荐 Song（含 sq/hr/reason 等），
// 两份尚未合并，合并前 mobile 继续用自己那份。

export interface SongPrivilege {
  id: number // 歌曲ID
  fee: number // 费用等级
  payed: number // 是否付费
  st: number // 状态
  pl: number // 播放权限级别
  dl: number // 下载权限级别
  sp: number // 单曲售卖级别
  cp: number // 版权信息
  subp: number // 订阅权限级别
  cs: boolean // 是否为云盘歌曲
  maxbr: number // 最高比特率
  fl: number // 比特率
  toast: boolean // 是否有toast提示
  flag: number // 标识
  preSell: boolean // 是否为预售
  playMaxbr: number // 播放时的最高比特率
  downloadMaxbr: number // 下载时的最高比特率
  maxBrLevel: string // 最高比特率级别
  playMaxBrLevel: string // 播放时的最高比特率级别
  downloadMaxBrLevel: string // 下载时的最高比特率级别
  plLevel: string // 播放权限级别
  dlLevel: string // 下载权限级别
  flLevel: string // 比特率级别
  rscl: any // 未知字段
  freeTrialPrivilege: {
    resConsumable: boolean // 资源是否可消费
    userConsumable: boolean // 用户是否可消费
    listenType: any // 未知字段
  }
  chargeInfoList: {
    rate: number // 比特率
    chargeUrl: null // 收费链接
    chargeMessage: null // 收费信息
    chargeType: number // 收费类型
  }[]
}

export interface SongQuality {
  br: number // 比特率
  fid: number // 文件ID
  size: number // 文件大小
  vd: number // 未知字段
}

export interface SongArtist {
  id: number // 艺术家ID
  name: string // 艺术家名称
  tns: string[] // 未知字段
  alias: string[] // 艺术家别名
}

export interface SongAlbum {
  id: number // 专辑ID
  name: string // 专辑名称
  picUrl: string // 专辑图片URL
  tns: string[] // 未知字段
  pic_str: string // 未知字段
  pic: number // 专辑图片标识
}

export interface Song {
  name: string // 歌曲名称
  id: number // 歌曲ID
  pst: number // 未知字段
  t: number // 未知字段
  ar: SongArtist[] // 艺术家数组
  alia: string[] // 歌曲别名
  pop: number // 流行度
  st: number // 状态
  rt: null // 未知字段
  fee: number // 费用等级
  v: number // 版本
  crbt: null // 未知字段
  cf: string // 未知字段
  al: SongAlbum // 专辑信息
  dt: number // 时长
  h: SongQuality // 高品质
  m: SongQuality // 中品质
  l: SongQuality // 低品质
  a: null // 未知字段
  cd: string // 专辑中的歌曲编号
  no: number // 序号
  rtUrl: null // 未知字段
  ftype: number // 文件类型
  rtUrls: any[] // 未知字段
  djId: number // 未知字段
  copyright: number // 版权信息
  s_id: number // 未知字段
  mark: number // 标记
  originCoverType: number // 原始封面类型
  originSongSimpleData: null // 未知字段
  single: number // 是否为单曲
  noCopyrightRcmd: null // 无版权推荐
  rtype: number // 未知字段
  rurl: null // 未知字段
  mst: number // 未知字段
  cp: number // 版权信息
  mv: number // 音乐视频ID
  publishTime: number // 发布时间戳
  privilege: SongPrivilege // 权限信息
}

export interface IAllPlayRecordItem {
  playCount: number // 播放次数
  score: number // 评分
  song: Song // 歌曲信息
}
