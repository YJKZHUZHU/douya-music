// 个性化推荐里的推荐歌单条目（/recommend/resource）。
// web 原名 IRecommendItem + Creator（src/store/personalRecommendation.ts:78-119），
// mobile 原名 IResourceItem + Creator（src/api/home.ts:87-127），字段列表一致，
// 差异仅在 nullability（web 更宽），这里取 web 的宽版本，并补上 mobile 有的 backgroundUrl。

export interface PlaylistCreator {
  avatarImgIdStr: string // 用户头像图片ID的字符串形式
  backgroundImgIdStr: string // 用户背景图片ID的字符串形式
  backgroundUrl: string // 用户背景图片的URL
  birthday: number // 用户生日，0表示未设置
  city: number // 用户所在的城市ID
  avatarUrl: string // 用户头像的URL
  authStatus: number // 用户的认证状态，1表示已认证
  userType: number // 用户类型，10表示某种特定的用户类型
  nickname: string // 用户的昵称
  gender: number // 用户的性别，0表示未设置
  accountStatus: number // 用户账号状态，0表示账号正常
  vipType: number // 用户的VIP类型，0表示非VIP
  province: number // 用户所在的省份ID
  avatarImgId: number // 用户头像图片ID
  backgroundImgId: number // 用户背景图片ID
  detailDescription: string // 用户的详细描述
  defaultAvatar: boolean // 是否使用默认头像
  expertTags: any[] | null // 专家标签，null表示没有
  djStatus: number // DJ身份状态，0表示不是DJ
  followed: boolean // 是否已关注该用户
  mutual: boolean // 是否互相关注
  remarkName: string | null // 用户的备注名
  description: string // 用户的描述
  userId: number // 用户的唯一ID
  signature: string // 用户的签名
  authority: number // 用户的权限等级
}

export interface RecommendItem {
  id: number // 歌单的ID
  type: number // 歌单的类型，1可能表示某种特定的类型
  name: string // 歌单的名称
  copywriter: string // 歌单的文案，空字符串表示无文案
  picUrl: string // 歌单封面图片的URL
  playcount: number // 歌单的播放次数
  createTime: number // 歌单的创建时间戳
  creator: PlaylistCreator // 歌单的创建者信息
  trackCount: number // 歌单中的音轨数量
  userId: number // 歌单所属用户的唯一ID
  alg: string // 歌单的算法标识，如"alg_mgc_red"可能表示某种推荐算法
}
