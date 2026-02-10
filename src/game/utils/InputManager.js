/**
 * 输入管理器
 * 管理键盘和鼠标输入
 */
export class InputManager {
  constructor() {
    this.keys = new Map()
    this.mouse = { x: 0, y: 0, isDown: false }
    this.isInitialized = false
  }

  /**
   * 初始化输入管理器
   */
  init() {
    if (this.isInitialized) return

    window.addEventListener('keydown', this.handleKeyDown.bind(this))
    window.addEventListener('keyup', this.handleKeyUp.bind(this))
    window.addEventListener('mousemove', this.handleMouseMove.bind(this))
    window.addEventListener('mousedown', this.handleMouseDown.bind(this))
    window.addEventListener('mouseup', this.handleMouseUp.bind(this))

    this.isInitialized = true
  }

  /**
   * 键盘按下事件
   */
  handleKeyDown(event) {
    this.keys.set(event.code, true)
  }

  /**
   * 键盘松开事件
   */
  handleKeyUp(event) {
    this.keys.set(event.code, false)
  }

  /**
   * 鼠标移动事件
   */
  handleMouseMove(event) {
    this.mouse.x = event.clientX
    this.mouse.y = event.clientY
  }

  /**
   * 鼠标按下事件
   */
  handleMouseDown(event) {
    this.mouse.isDown = true
    this.mouse.button = event.button
  }

  /**
   * 鼠标松开事件
   */
  handleMouseUp(event) {
    this.mouse.isDown = false
  }

  /**
   * 检查按键是否按下
   * @param {string} keyCode - 按键代码
   * @returns {boolean}
   */
  isKeyDown(keyCode) {
    return this.keys.get(keyCode) || false
  }

  /**
   * 检查任意按键是否按下
   * @param {string[]} keyCodes - 按键代码数组
   * @returns {boolean}
   */
  isAnyKeyDown(keyCodes) {
    return keyCodes.some(code => this.isKeyDown(code))
  }

  /**
   * 清除所有输入状态
   */
  clear() {
    this.keys.clear()
    this.mouse.isDown = false
  }

  /**
   * 销毁输入管理器
   */
  destroy() {
    window.removeEventListener('keydown', this.handleKeyDown.bind(this))
    window.removeEventListener('keyup', this.handleKeyUp.bind(this))
    window.removeEventListener('mousemove', this.handleMouseMove.bind(this))
    window.removeEventListener('mousedown', this.handleMouseDown.bind(this))
    window.removeEventListener('mouseup', this.handleMouseUp.bind(this))
    this.isInitialized = false
  }
}
