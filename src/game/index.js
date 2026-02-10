/**
 * PixiJS 游戏主入口
 * 负责初始化 PIXI 应用、管理游戏循环、场景切换等
 */
import { Application } from 'pixi.js'
import { GameScene } from './scenes/GameScene.js'
import { LobbyScene } from './scenes/LobbyScene.js'
import { ShopScene } from './scenes/ShopScene.js'
import { InventoryScene } from './scenes/InventoryScene.js'
import { IntroScene } from './scenes/IntroScene.js'

class Game {
  constructor() {
    this.app = null
    this.container = null
    this.currentScene = null
    this.scenes = {
      GameScene,
      LobbyScene,
      ShopScene,
      InventoryScene,
      IntroScene
    }
  }

  /**
   * 初始化游戏
   * @param {HTMLElement} container - 游戏容器元素
   * @param {Object} config - PIXI 配置
   */
  async init(container, config = {}) {
    this.container = container

    const defaultConfig = {
      width: container.clientWidth || 800,
      height: container.clientHeight || 600,
      background: '#1099bb',
      resizeTo: container,
      ...config
    }

    this.app = new Application()
    await this.app.init(defaultConfig)
    container.appendChild(this.app.canvas)

    this.app.game = this
    window.addEventListener('resize', this.handleResize.bind(this))
  }

  /**
   * 切换场景
   * @param {string|Scene} sceneName - 场景名称或场景类
   * @param {Object} data - 传递给场景的数据
   */
  async switchScene(sceneName, data = {}) {
    if (this.currentScene) {
      this.currentScene.destroy()
      this.app.stage.removeChild(this.currentScene)
    }

    const SceneClass = typeof sceneName === 'string' ? this.scenes[sceneName] : sceneName
    if (!SceneClass) {
      console.error(`场景不存在: ${sceneName}`)
      return
    }

    this.currentScene = new SceneClass(this.app, data)
    console.log('SceneClass', this.currentScene)
    await this.currentScene.initPromise
    this.app.stage.addChild(this.currentScene)
  }

  /**
   * 处理窗口大小调整
   */
  handleResize() {
    if (this.currentScene && this.currentScene.onResize) {
      this.currentScene.onResize()
    }
  }

  /**
   * 销毁游戏
   */
  destroy() {
    if (this.currentScene) {
      this.currentScene.destroy()
    }
    if (this.app) {
      this.app.destroy(true, true)
    }
    window.removeEventListener('resize', this.handleResize.bind(this))
  }
}

export default new Game()
