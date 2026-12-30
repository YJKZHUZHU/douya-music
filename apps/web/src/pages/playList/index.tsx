/** @format */

import {
  FolderAddOutlined,
  CheckOutlined,
  EditOutlined,
  CaretDownOutlined,
  CaretUpOutlined,
  CaretRightFilled,
  PlusOutlined,
  CustomerServiceOutlined,
  SearchOutlined,
  CloseOutlined,
  ShareAltOutlined
} from "@ant-design/icons"
import {Flex, Tag, Modal, Checkbox, Button, Skeleton, Tooltip} from "antd"
import {history, useParams} from "@umijs/max"
import {Comment, Image} from "@/components"
import dayjs from "dayjs"
import Utils from "@/help"
import classNames from "classnames"
import {
  useGetDetail,
  useGetLikelist,
  useLoading,
  usePlayListDetailData
} from "@/store/playlistDetail"
import {ListTable, Collection} from "./components"
import {
  useGetSongInfo,
  useSetPlayRecordTip,
  useSetQueue,
  useAppendToQueue,
  ISongsItem,
  useIsRemind,
  useSetIsRemind
} from "@/store/player"
import {MouseEventHandler, useEffect, useMemo, useRef, useState} from "react"
import {CommentTypeEnum} from "@/types/comment"
import {useVirtualListHeight} from "@/hooks"
import {EnumLocalStorage, getItem} from "@/help/cache"
import {extractCoverColors} from "@/help/coverColor"
import {rgba} from "@/help/colorPick"
import {isDarkMode} from "@/help/theme"
import {useThemeMode} from "@/store/theme"
import "./index.scss"

// 虚拟列表高度补偿：滚动容器高度需减去本页固定 chrome 才是歌曲列表的可视高度。
// 容器内边距由 useVirtualListHeight 自行扣除，这里只算卡片内部分：
// 沉浸头 26+208+8=242 + Tabs 吸顶条 margin 14 + 高 52 + 表头 40 + 列表底部留白 16 = 364。
// 头部高度随标签/简介换行略有浮动，需视觉校准。
const LIST_HEIGHT_OFFSET = 364

const PlayList = () => {
  const [showAll, setShowAll] = useState(false)
  const {id} = useParams() as unknown as {id: string}
  const getSongInfo = useGetSongInfo()
  const getLikelist = useGetLikelist()

  const setQueue = useSetQueue()
  const appendToQueue = useAppendToQueue()
  const playListDetail = usePlayListDetailData(Number(id))!
  const getDetail = useGetDetail()
  const setPlayRecordTip = useSetPlayRecordTip()
  const isRemind = useIsRemind()
  const setIsRemind = useSetIsRemind()

  const [open, setIsOpen] = useState(false)

  const loading = useLoading()
  // 不再订阅 playHistory / playRecord：它们每切歌都变，订阅会让整页（含千行表）跟着重渲染。
  // playHistory 改为 onAdd 回调内按需 getState 读取
  const virtualHeight = useVirtualListHeight(0)
  const listHeight = useMemo(
    () => (virtualHeight !== 0 ? Math.max(virtualHeight - LIST_HEIGHT_OFFSET, 0) : 0),
    [virtualHeight]
  )

  const [activeTab, setActiveTab] = useState("1")
  // 已访问过的 Tab 保持挂载（对齐 antd Tabs 默认行为：首次激活后不销毁，评论/收藏者的
  // 接口数据与滚动位置不因切 Tab 丢失）
  const [visited, setVisited] = useState<string[]>(["1"])
  const [searchKw, setSearchKw] = useState("")

  // 页面级封面取色：沉浸头氛围光 --pl-amb1/2（同 layouts/AmbientCover 的机制，
  // 但只作用于歌单卡片头部，取不到色回退 index.scss 里的 accent 派生默认值）
  const pageRef = useRef<HTMLDivElement>(null)
  const mode = useThemeMode()
  const coverUrl = playListDetail?.playlist?.coverImgUrl

  useEffect(() => {
    getLikelist()
    getDetail(Number(id))
  }, [id])

  useEffect(() => {
    const root = pageRef.current
    if (!root) return
    const clear = () => {
      root.style.removeProperty("--pl-amb1")
      root.style.removeProperty("--pl-amb2")
    }
    if (!coverUrl) {
      clear()
      return
    }
    let cancelled = false
    extractCoverColors(coverUrl).then((colors) => {
      // 切歌单快时前一张的结果可能后到，过期直接丢弃
      if (cancelled) return
      if (!colors) {
        clear()
        return
      }
      const dark = isDarkMode(mode)
      // 页面级氛围光比全局环境光淡：只铺头部一层，不压歌曲列表的可读性
      root.style.setProperty("--pl-amb1", rgba(colors[0], dark ? 0.3 : 0.18))
      root.style.setProperty("--pl-amb2", rgba(colors[1], dark ? 0.22 : 0.12))
    })
    return () => {
      cancelled = true
    }
  }, [coverUrl, mode])

  const onPlay = () => {
    if (playListDetail?.playlist) {
      getSongInfo(playListDetail?.playlist?.tracks[0]?.id, undefined, playListDetail.playlist.name)

      setQueue(playListDetail?.playlist?.tracks as ISongsItem[])
      setPlayRecordTip("已开始播放")
      setIsOpen(false)
    }
  }

  const onPlayAll = () => {
    if (!isRemind) {
      setIsOpen(true)
      return
    }
    onPlay()
  }

  const onAdd: MouseEventHandler<HTMLSpanElement> = (e) => {
    e.stopPropagation()
    const tracks = playListDetail?.playlist?.tracks ?? []
    // 去重与「必须生成新数组再 set」都收进 store 的 appendToQueue，
    // 页面不再自己读 getState 拼数组
    appendToQueue(tracks as ISongsItem[])
    setPlayRecordTip("已添加到播放列表")
  }

  const onTabChange = (key: string) => {
    setActiveTab(key)
    setVisited((v) => (v.includes(key) ? v : [...v, key]))
  }

  // 搜索过滤：即时、大小写不敏感，命中 标题 / 歌手 / 专辑 任一字段；仅作用于歌曲列表
  const keyword = activeTab === "1" ? searchKw.trim() : ""
  const tracks = useMemo(() => playListDetail?.playlist?.tracks ?? [], [playListDetail])
  const filteredTracks = useMemo(() => {
    if (!keyword) return tracks
    const k = keyword.toLowerCase()
    return tracks.filter(
      (t) =>
        t.name?.toLowerCase().includes(k) ||
        t.ar?.some((a) => a.name?.toLowerCase().includes(k)) ||
        t.al?.name?.toLowerCase().includes(k)
    )
  }, [tracks, keyword])

  // 创建者才显示编辑笔（原 !subscribed 的判断会让所有未收藏用户都看到编辑入口）
  const isCreator = useMemo(() => {
    const uid = getItem(EnumLocalStorage.userId)
    return uid != null && String(uid) === String(playListDetail?.playlist?.creator?.userId)
  }, [playListDetail])

  // Comment / Collection 的 JSX 用 useMemo 稳定引用：只依赖 id，
  // 歌曲数据 / loading 变化时不会重建这两个子树，避免无谓的重挂载与重渲染
  const commentNode = useMemo(
    () => (
      <div className=" min-h-[200px]">
        <Comment id={Number(id)} type={CommentTypeEnum.playList} />
      </div>
    ),
    [id]
  )
  const collectionNode = useMemo(
    () => (
      <div className=" min-h-[200px]">
        <Collection id={Number(id)} />
      </div>
    ),
    [id]
  )

  const tabs = useMemo(
    () => [
      {key: "1", label: "歌曲", count: playListDetail?.playlist?.trackCount || 0},
      {
        key: "2",
        label: "评论",
        count: playListDetail?.playlist?.commentCount || 0
      },
      {
        key: "3",
        label: "收藏者",
        count: playListDetail?.playlist?.subscribedCount || 0
      }
    ],
    [playListDetail]
  )

  return (
    <div ref={pageRef} className="pl-page">
      {/* ---------- Z1~Z5 沉浸头 ---------- */}
      <div className="pl-hero">
        {!playListDetail?.playlist && loading ? (
          <Flex gap={24}>
            <Skeleton.Avatar active shape="square" size={208} />
            <Flex flex={1} vertical gap={16} className="min-w-0 pt-[6px]">
              <Skeleton active title paragraph={{rows: 4}} />
            </Flex>
          </Flex>
        ) : (
          <div className="pl-hero-grid">
            <div className="pl-cover-wrap">
              <Image
                className="pl-cover-img"
                size={[208, 208]}
                multiple={2}
                src={coverUrl}
                width={208}
                height={208}
              />
              <span className="pl-cover-badge">
                <CustomerServiceOutlined />
                {Utils.tranNumber(+playListDetail?.playlist?.playCount!, 0) || 0}
              </span>
              <div className="pl-cover-hover" onClick={onPlayAll} title="播放全部">
                <span className="pl-big-play">
                  <CaretRightFilled />
                </span>
              </div>
            </div>

            <div className="pl-hero-info">
              <div className="pl-title-row">
                <span className="pl-type-chip">歌单</span>
                <span className="pl-title" title={playListDetail?.playlist?.name}>
                  {playListDetail?.playlist?.name}
                </span>
                {isCreator && (
                  <Tooltip title="编辑歌单">
                    <EditOutlined
                      className="pl-edit"
                      onClick={() =>
                        history.push(`/edit-song-list?id=${playListDetail?.playlist?.id}`)
                      }
                    />
                  </Tooltip>
                )}
              </div>

              <div className="pl-meta">
                <Image
                  className="pl-meta-avatar"
                  size={[24, 24]}
                  multiple={2}
                  src={playListDetail?.playlist?.creator?.avatarUrl}
                  width={24}
                  height={24}
                />
                <span
                  className="pl-nick"
                  onClick={() =>
                    history.push(`/homepage/${playListDetail?.playlist?.userId}`)
                  }>
                  {playListDetail?.playlist?.creator?.nickname}
                </span>
                <span className="pl-date">
                  {dayjs(playListDetail?.playlist?.createTime).format("YYYY-MM-DD")}创建
                </span>
              </div>

              {(playListDetail?.playlist?.creator?.expertTags?.length ||
                playListDetail?.playlist?.tags?.length) && (
                <div className="pl-tags-row">
                  <span className="text-[var(--text-mute)]">标签：</span>
                  {(playListDetail?.playlist?.creator?.expertTags ||
                    playListDetail?.playlist?.tags ||
                    []).map((item: string) => (
                    <Tag
                      color="green"
                      variant="filled"
                      key={item}
                      onClick={() => history.push(`/find-music/song-list?tag=${item}`)}>
                      {item}
                    </Tag>
                  ))}
                </div>
              )}

              {playListDetail?.playlist?.description && (
                <Flex className="min-w-0" gap={4}>
                  <span
                    className={classNames("pl-desc", {expanded: showAll})}
                    onClick={() => setShowAll((s) => !s)}>
                    {playListDetail?.playlist?.description}
                  </span>
                  <span
                    className="pl-caret"
                    onClick={() => setShowAll((s) => !s)}
                    title={showAll ? "收起" : "展开"}>
                    {showAll ? <CaretUpOutlined /> : <CaretDownOutlined />}
                  </span>
                </Flex>
              )}

              <div className="pl-actions">
                {/* 渐变分体胶囊：主段替换队列播放（沿用「替换播放列表」确认），
                    分体「＋」仅追加、不弹确认 */}
                <div className="pl-pill-btn-main">
                  <span className="pl-pill-main" onClick={onPlayAll}>
                    <span className="tri" />
                    播放全部
                  </span>
                  <Tooltip title="添加全部到播放列表">
                    <span className="pl-pill-main-add" onClick={onAdd}>
                      <PlusOutlined />
                    </span>
                  </Tooltip>
                </div>

                <span
                  className={classNames("pl-pill", {
                    subscribed: playListDetail?.playlist?.subscribed
                  })}>
                  {playListDetail?.playlist?.subscribed ? <CheckOutlined /> : <FolderAddOutlined />}
                  {playListDetail?.playlist?.subscribed ? "已收藏" : "收藏"}
                  <span className="cnt">
                    ({Utils.tranNumber(playListDetail?.playlist?.subscribedCount, 0)})
                  </span>
                </span>

                <span className="pl-pill">
                  <ShareAltOutlined />
                  分享
                  <span className="cnt">
                    ({Utils.tranNumber(playListDetail?.playlist?.shareCount, 0)})
                  </span>
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ---------- Z6 Tabs + 歌单内搜索（sticky 玻璃条 + accent ink bar） ---------- */}
      <div className="pl-tabs">
        {tabs.map((tab) => (
          <div
            key={tab.key}
            className={classNames("pl-tab", {active: activeTab === tab.key})}
            onClick={() => onTabChange(tab.key)}>
            {tab.label}
            <span className="pl-tab-n">{Utils.tranNumber(tab.count, 0)}</span>
            <span className="pl-tab-ink" />
          </div>
        ))}

        {activeTab === "1" && (
          <div
            className={classNames("pl-tabs-search", {filled: !!searchKw})}
            onClick={(e) => e.currentTarget.querySelector("input")?.focus()}>
            <SearchOutlined />
            <input
              value={searchKw}
              placeholder="搜索歌单内歌曲"
              onChange={(e) => setSearchKw(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setSearchKw("")
                e.stopPropagation()
              }}
            />
            {searchKw && (
              <span className="pl-search-clear" title="清空" onClick={() => setSearchKw("")}>
                <CloseOutlined />
              </span>
            )}
          </div>
        )}
      </div>

      {/* ---------- Tab 内容：首次激活后保持挂载，切走时隐藏 ---------- */}
      {visited.includes("1") && (
        <div style={{display: activeTab === "1" ? "block" : "none"}}>
          <ListTable
            key={id}
            data={filteredTracks}
            loading={loading}
            height={listHeight}
            source={playListDetail?.playlist?.name}
            keyword={keyword}
          />
        </div>
      )}
      {visited.includes("2") && (
        <div style={{display: activeTab === "2" ? "block" : "none"}}>{commentNode}</div>
      )}
      {visited.includes("3") && (
        <div style={{display: activeTab === "3" ? "block" : "none"}}>{collectionNode}</div>
      )}

      <Modal
        width={400}
        classNames={{header: "text-center text-[var(--text-strong)] font-[600] ", body: "flex justify-center"}}
        title="替换播放列表"
        open={open}
        onCancel={() => {
          setIsRemind(false)
          setIsOpen(false)
        }}
        footer={
          <Flex justify="center">
            <Button type="primary" onClick={onPlay}>
              继续
            </Button>
          </Flex>
        }>
        <Flex vertical gap={12}>
          <span>"播放全部"，将会替换当前播放列表，是否继续</span>
          <Checkbox checked={isRemind} onChange={(e) => setIsRemind(e.target.checked)}>
            不再提醒
          </Checkbox>
        </Flex>
      </Modal>
    </div>
  )
}

export default PlayList
