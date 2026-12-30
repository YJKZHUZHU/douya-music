/** @format */

import {FC, memo} from "react"
import {Dropdown, Skeleton} from "antd"
import VirtualList from "rc-virtual-list"
import {
  CaretRightOutlined,
  PlusOutlined,
  EllipsisOutlined,
  CustomerServiceOutlined,
  PlayCircleOutlined
} from "@ant-design/icons"
import {Artists, Empty, HighlightText, Tag, VideoIcon, Like} from "@/components"
import Utils from "@/help"
import {history} from "@umijs/max"
import {usePlayer, useIsPlay, ISongsItem} from "@/store/player"
import {Track} from "@/types/playlistDetails"
import classNames from "classnames"

interface TableListProps {
  data: Track[]
  loading: boolean
  /** 虚拟列表可视高度，由 playList 页按滚动容器高度减去页头/表头等固定 chrome 计算后传入 */
  height: number
  /** 播放来源（一般为歌单名），点击行播放时透传给 getSongInfo */
  source?: string
  /** 歌单内搜索关键词：命中字段高亮；为空表示未在搜索 */
  keyword?: string
}

/** 播放中均衡条（ accent 三柱，暂停静止）。只挂在当前播放行上，订阅 isPlay。 */
const EqBars: FC = () => {
  const isPlay = useIsPlay()
  return (
    <span className={classNames("pl-eqbars", {"paused": !isPlay})}>
      <i />
      <i />
      <i />
    </span>
  )
}

/**
 * 单行。行自己订阅「是否正在播放」（布尔 selector，切歌时只有旧/新当前行重渲染），
 * 千曲歌单不随 songId 全表重渲染。序号列：补零序号 → hover ▶ → 播放中均衡条。
 */
interface RowProps {
  item: Track
  index: number
  source?: string
  /** 搜索关键词；空串表示未搜索，不高亮 */
  keyword?: string
}

const Row: FC<RowProps> = ({item, index, source, keyword = ""}) => {
  const playing = usePlayer((state) => String(state.songId) === String(item.id))

  const onPlay = () => {
    // 点击行播放沿用 ListTable 原 onClick → getSongInfo 行为
    usePlayer.getState().getSongInfo(item?.id, undefined, source)
  }

  // 单曲入队：actions 走 getState 按需读取（对齐父页 onAdd 的做法，避免每行挂 store 订阅）
  const onAppend = (e: React.MouseEvent) => {
    e.stopPropagation()
    const state = usePlayer.getState()
    state.appendToQueue([item as ISongsItem])
    state.setPlayRecordTip("已添加到播放列表")
  }

  const menu = {
    items: [
      {key: "album", icon: <PlayCircleOutlined />, label: "查看专辑", disabled: !item?.al?.id},
      {
        key: "artist",
        icon: <CustomerServiceOutlined />,
        label: "查看歌手",
        disabled: !item?.ar?.[0]?.id
      },
      {key: "mv", icon: <CaretRightOutlined />, label: "查看MV", disabled: !item?.mv}
    ],
    onClick: ({key}: {key: string}) => {
      if (key === "album" && item?.al?.id) history.push(`/album/${item.al.id}`)
      if (key === "artist" && item?.ar?.[0]?.id)
        history.push(`/artists-detail?id=${item.ar[0].id}&name=${item.ar[0].name}`)
      if (key === "mv" && item?.mv) history.push(`/mv-detail/${item.mv}`)
    }
  }

  return (
    <div
      onClick={onPlay}
      className={classNames("pl-row", {
        "bg-[var(--surface)]": index % 2 === 0,
        "bg-[var(--surface-2)]": index % 2 !== 0,
        playing
      })}>
      <RowIdx id={item.id} index={index} />

      <div className="pl-t-cell">
        <div className="pl-t-lines">
          <div className="pl-t-name-line">
            <span className="pl-t-name" title={item.name}>
              {keyword ? <HighlightText content={item.name} pattern={keyword} /> : item.name}
            </span>
            {item?.alia && item?.alia.length !== 0 && (
              <span className="pl-t-alias">({item?.alia?.join()})</span>
            )}
            {item.hr && (
              <Tag color="#FB5024" borderColor="#FA906D">
                Hi-Res
              </Tag>
            )}
            {item.sq && (
              <Tag color="#FB5024" borderColor="#FA906D">
                SQ
              </Tag>
            )}
            <VideoIcon type="mv" id={item.mv} />
          </div>
          <div className="pl-t-artist">
            <Artists color="var(--text-sub)" hoverColor="var(--text-strong)" data={item.ar} />
          </div>
        </div>
      </div>

      <div
        onClick={(e) => {
          e.stopPropagation()
          history.push(`/album/${item?.al?.id}`)
        }}
        className="pl-t-album"
        title={item?.al?.name}>
        {keyword ? <HighlightText content={item?.al?.name ?? ""} pattern={keyword} /> : item?.al?.name}
      </div>

      <div className="pl-col-fav-cell">
        {/* 心形统一 accent（设计稿 .heart.liked → var(--accent)），覆盖默认红 */}
        <Like id={item.id} className="!text-[var(--accent)]" />
      </div>

      <div className="pl-col-dur">{Utils.formatSeconds(item?.dt)}</div>

      <div className="pl-row-actions">
        <span className="pl-row-act" title="加入播放列表" onClick={onAppend}>
          <PlusOutlined />
        </span>
        <Dropdown menu={menu} trigger={["click"]}>
          <span
            className="pl-row-act"
            title="更多"
            onClick={(e) => {
              e.stopPropagation()
            }}>
            <EllipsisOutlined />
          </span>
        </Dropdown>
      </div>
    </div>
  )
}

/** 序号列：补零序号 / hover ▶ / 播放中均衡条（当前行才挂均衡条） */
const RowIdx: FC<{id: string | number; index: number}> = memo(({id, index}) => {
  const active = usePlayer((state) => String(state.songId) === String(id))
  return (
    <div className="pl-row-idx">
      {active ? (
        <EqBars />
      ) : (
        <>
          <span className="pl-no">{Utils.generateIndex(index)}</span>
          <span className="pl-hover-play" title="播放">
            <CaretRightOutlined />
          </span>
        </>
      )}
    </div>
  )
})

const TableList: FC<TableListProps> = (props) => {
  const {data = [], loading, height = 0, source, keyword = ""} = props

  return (
    <>
      <div className="pl-thead">
        <span>#</span>
        <span>标题</span>
        <span>专辑</span>
        <span className="pl-col-fav">喜欢</span>
        <span className="pl-col-dur">时长</span>
      </div>

      <div className="pl-rows">
        {/* 首次加载：骨架行代替整页 Spin，行高与真实行一致不跳动 */}
        {loading && data.length === 0 && (
          <div>
            {Array.from({length: 8}).map((_, i) => (
              <div className="pl-skel-row" key={i}>
                <Skeleton
                  active
                  title={false}
                  paragraph={{rows: 1, width: `${44 + (i % 3) * 14}%`}}
                />
              </div>
            ))}
          </div>
        )}

        {!loading && data.length === 0 && (
          <Empty desc={keyword ? `没有找到与「${keyword}」相关的歌曲` : "暂无歌曲"} />
        )}

        {/* 行高 56px 两行式行，rc-virtual-list 虚拟化：fullHeight + itemHeight + height +
            itemKey="id"，写法对齐 search-detail/components/Single.tsx。表头 sticky 在
            VirtualList 外；斑马纹沿用渲染函数的 index（绝对索引，滚动后仍正确）。
            无数据时不渲染 VirtualList，避免 Empty 下方再撑出固定高度的空白 */}
        {data.length > 0 && (
          <VirtualList
            fullHeight
            itemHeight={56}
            height={height}
            data={data}
            styles={{verticalScrollBarThumb: {display: "none"}}}
            itemKey="id">
            {(item: Track, index: number) => (
              <Row key={item.id} item={item} index={index} source={source} keyword={keyword} />
            )}
          </VirtualList>
        )}
      </div>
    </>
  )
}

// 父页在 loading / 歌单数据 / 虚拟高度变化时会重渲染；千曲歌单不 memo 的话整张表要跟着全量 reconcile。
// data 传的是 store 里的数组引用（稳定），memo 的浅比较能真正命中。
export default memo(TableList)
