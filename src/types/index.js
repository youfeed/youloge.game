/**
 * 游戏类型定义
 */

/**
 * 游戏配置类型
 * @typedef {Object} GameConfig
 * @property {number} width - 游戏宽度
 * @property {number} height - 游戏高度
 * @property {string} background - 背景颜色
 * @property {number} [fps] - 目标帧率
 */

/**
 * 场景数据类型
 * @typedef {Object} SceneData
 * @property {string} [level] - 关卡ID
 * @property {Object} [playerState] - 玩家状态
 * @property {Object} [gameState] - 游戏状态
 */

/**
 * 实体配置类型
 * @typedef {Object} EntityConfig
 * @property {number} x - X坐标
 * @property {number} y - Y坐标
 * @property {number} [rotation] - 旋转角度
 * @property {number} [scale] - 缩放比例
 * @property {Object} [properties] - 自定义属性
 */
