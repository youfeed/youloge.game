/**
 * 游戏工具函数集合
 */

/**
 * 检测两个物体之间的距离
 * @param {Object} obj1 - 第一个物体,需要有 x, y 属性
 * @param {Object} obj2 - 第二个物体,需要有 x, y 属性
 * @returns {number}
 */
export function getDistance(obj1, obj2) {
  const dx = obj2.x - obj1.x
  const dy = obj2.y - obj1.y
  return Math.sqrt(dx * dx + dy * dy)
}

/**
 * 检测圆形碰撞
 * @param {Object} obj1 - 第一个物体
 * @param {Object} obj2 - 第二个物体
 * @returns {boolean}
 */
export function checkCircleCollision(obj1, obj2) {
  const distance = getDistance(obj1, obj2)
  return distance < (obj1.radius + obj2.radius)
}

/**
 * 检测矩形碰撞 (AABB)
 * @param {Object} rect1 - 第一个矩形 {x, y, width, height}
 * @param {Object} rect2 - 第二个矩形 {x, y, width, height}
 * @returns {boolean}
 */
export function checkRectCollision(rect1, rect2) {
  return (
    rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x &&
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y
  )
}

/**
 * 限制数值在范围内
 * @param {number} value - 要限制的值
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {number}
 */
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

/**
 * 线性插值
 * @param {number} start - 起始值
 * @param {number} end - 结束值
 * @param {number} t - 插值因子 (0-1)
 * @returns {number}
 */
export function lerp(start, end, t) {
  return start + (end - start) * t
}

/**
 * 角度转换为弧度
 * @param {number} degrees - 角度
 * @returns {number}
 */
export function degToRad(degrees) {
  return degrees * (Math.PI / 180)
}

/**
 * 弧度转换为角度
 * @param {number} radians - 弧度
 * @returns {number}
 */
export function radToDeg(radians) {
  return radians * (180 / Math.PI)
}

/**
 * 生成随机整数
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {number}
 */
export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/**
 * 生成随机浮点数
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {number}
 */
export function randomFloat(min, max) {
  return Math.random() * (max - min) + min
}

/**
 * 从数组中随机选择一个元素
 * @param {Array} array - 数组
 * @returns {*}
 */
export function randomChoice(array) {
  return array[Math.floor(Math.random() * array.length)]
}
