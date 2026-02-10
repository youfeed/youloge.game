/**
 * 基础场景类
 * 所有游戏场景都应该继承此类
 */
import { Container } from 'pixi.js'

export class BaseScene extends Container {
  constructor(app, data = {}) {
    super()
    this.app = app
    this.data = data
    this.isLoaded = false
    this.initPromise = this.init()
  }

  /**
   * 初始化场景
   */
  async init() {
    this.setup()
    this.visible = true // 确保场景可见
    await this.create()
    this.start()
    this.isLoaded = true
  }

  /**
   * 设置场景配置
   */
  setup() {
    // 子类重写
  }

  /**
   * 创建游戏对象
   */
  create() {
    // 子类重写
  }

  /**
   * 开始场景逻辑
   */
  start() {
    // 子类重写
  }

  /**
   * 每帧更新
   * @param {number} delta - 时间增量
   */
  update(delta) {
    // 子类重写
  }

  /**
   * 窗口大小调整时调用
   */
  onResize() {
    // 子类重写
  }

  /**
   * 场景暂停
   */
  pause() {
    this.visible = false
  }

  /**
   * 场景恢复
   */
  resume() {
    this.visible = true
  }

  /**
   * 销毁场景
   */
  destroy() {
    this.isLoaded = false
    super.destroy({ children: true })
  }
}
