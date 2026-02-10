/**
 * 基础实体类
 * 游戏中的所有可交互对象都应继承此类
 */
import { Container } from 'pixi.js'

export class BaseEntity extends Container {
  constructor(config = {}) {
    super()
    this.config = config
    this.isActive = true
    this.velocity = { x: 0, y: 0 }
    this.acceleration = { x: 0, y: 0 }

    // 先确保 x 和 y 有效
    this.x = 0
    this.y = 0

    this.setup()
  }

  /**
   * 设置实体
   */
  setup() {
    // 设置位置
    this.x = this.config.x || 0
    this.y = this.config.y || 0

    // 设置旋转
    if (this.config.rotation !== undefined) {
      this.rotation = this.config.rotation
    }

    // 设置缩放
    if (this.config.scale !== undefined) {
      this.scale.set(this.config.scale)
    }
  }

  /**
   * 每帧更新
   * @param {number} delta - 时间增量
   */
  update(delta) {
    if (!this.isActive) return

    // 检查delta是否有效
    if (typeof delta !== 'number' || isNaN(delta)) {
      console.error('update: delta 无效', delta)
      return
    }

    // 检查velocity是否有效
    if (isNaN(this.velocity.x) || isNaN(this.velocity.y)) {
      console.error('update: velocity 为 NaN,重置为 0')
      this.velocity = { x: 0, y: 0 }
    }

    // 检查加速度是否有效
    if (isNaN(this.acceleration.x) || isNaN(this.acceleration.y)) {
      console.error('update: acceleration 为 NaN,重置为 0')
      this.acceleration = { x: 0, y: 0 }
    }

    // 检查当前坐标是否有效
    if (isNaN(this.x) || isNaN(this.y)) {
      console.error('update: 坐标为 NaN,跳过更新', { x: this.x, y: this.y })
      return
    }

    // 应用速度
    this.x += this.velocity.x * delta
    this.y += this.velocity.y * delta

    // 应用加速度
    this.velocity.x += this.acceleration.x * delta
    this.velocity.y += this.acceleration.y * delta
  }

  /**
   * 设置速度
   * @param {number} x - X轴速度
   * @param {number} y - Y轴速度
   */
  setVelocity(x, y) {
    this.velocity.x = x
    this.velocity.y = y
  }

  /**
   * 设置加速度
   * @param {number} x - X轴加速度
   * @param {number} y - Y轴加速度
   */
  setAcceleration(x, y) {
    this.acceleration.x = x
    this.acceleration.y = y
  }

  /**
   * 停止运动
   */
  stop() {
    this.velocity = { x: 0, y: 0 }
    this.acceleration = { x: 0, y: 0 }
  }

  /**
   * 激活/停用实体
   * @param {boolean} active - 是否激活
   */
  setActive(active) {
    this.isActive = active
    this.visible = active
  }

  /**
   * 销毁实体
   */
  destroy() {
    this.isActive = false
    super.destroy({ children: true })
  }
}
