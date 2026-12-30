/** @format */

/**
 * 封面取色纯算法已抽到 @douya/utils（只吃像素、不碰 DOM，mobile 也可直接用），
 * 加载图片 / 画 canvas / 处理 CORS 在 @/help/coverColor，这里 re-export 保持导入路径不变。
 */

export {pickCoverColors, rgba} from "@douya/utils"
