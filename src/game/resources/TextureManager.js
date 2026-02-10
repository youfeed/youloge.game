/**
 * 纹理/图块集管理器
 * 负责加载和管理游戏纹理资源
 */
import { Assets, Sprite } from 'pixi.js'

export class TextureManager {
  constructor() {
    this.textures = new Map()
    this.spritesheets = new Map()
    this.isLoaded = false
  }

  /**
   * 加载纹理资源
   * @param {Object} assetsConfig - 资源配置对象
   */
  async loadAssets(assetsConfig) {
    const loadPromises = []

    // 加载精灵图集(JSON + PNG)
    if (assetsConfig.spritesheets) {
      for (const sheet of assetsConfig.spritesheets) {
        loadPromises.push(this.loadSpritesheet(sheet.json, sheet.image))
      }
    }

    // 加载单独纹理
    if (assetsConfig.textures) {
      for (const texture of assetsConfig.textures) {
        loadPromises.push(this.loadTexture(texture.name, texture.path))
      }
    }

    await Promise.all(loadPromises)
    this.isLoaded = true
  }

  /**
   * 加载精灵图集
   * @param {string} jsonPath - JSON文件路径
   * @param {string} imagePath - 图片文件路径
   */
  async loadSpritesheet(jsonPath, imagePath) {
    try {
      const result = await Assets.load(jsonPath)
      this.spritesheets.set(jsonPath, result)
      console.log(`✓ 加载精灵图集: ${jsonPath}`)
    } catch (error) {
      console.error(`✗ 加载精灵图集失败: ${jsonPath}`, error)
    }
  }

  /**
   * 加载单个纹理
   * @param {string} name - 纹理名称
   * @param {string} path - 纹理路径
   */
  async loadTexture(name, path) {
    try {
      const texture = await Assets.load(path)
      this.textures.set(name, texture)
      console.log(`✓ 加载纹理: ${name}`)
    } catch (error) {
      console.error(`✗ 加载纹理失败: ${name}`, error)
    }
  }

  /**
   * 获取纹理
   * @param {string} name - 纹理名称
   * @returns {Texture}
   */
  getTexture(name) {
    return this.textures.get(name)
  }

  /**
   * 从精灵图集中获取帧
   * @param {string} sheetName - 精灵图集名称
   * @param {string} frameName - 帧名称
   * @returns {Texture}
   */
  getFrame(sheetName, frameName) {
    const sheet = this.spritesheets.get(sheetName)
    if (sheet && sheet.textures) {
      return sheet.textures[frameName]
    }
    return null
  }

  /**
   * 从精灵图集中获取动画帧
   * @param {string} sheetName - 精灵图集名称
   * @param {string} animationName - 动画名称
   * @returns {Texture[]}
   */
  getAnimationFrames(sheetName, animationName) {
    const sheet = this.spritesheets.get(sheetName)
    if (sheet && sheet.data && sheet.data.animations) {
      const frameNames = sheet.data.animations[animationName]
      if (frameNames) {
        return frameNames.map(name => sheet.textures[name])
      }
    }
    return []
  }

  /**
   * 创建精灵
   * @param {string} textureName - 纹理名称
   * @returns {Sprite}
   */
  createSprite(textureName) {
    const texture = this.getTexture(textureName)
    if (!texture) {
      console.warn(`纹理不存在: ${textureName}`)
      return null
    }
    return new Sprite(texture)
  }

  /**
   * 从精灵图集创建精灵
   * @param {string} sheetName - 精灵图集名称
   * @param {string} frameName - 帧名称
   * @returns {Sprite}
   */
  createSpriteFromSheet(sheetName, frameName) {
    const texture = this.getFrame(sheetName, frameName)
    if (!texture) {
      console.warn(`帧不存在: ${sheetName}/${frameName}`)
      return null
    }
    return new Sprite(texture)
  }

  /**
   * 预加载所有资源
   */
  async preload() {
    const assetsConfig = {
      spritesheets: [
        {
          json: '/gfx/Overworld.json',
          image: '/gfx/Overworld.png'
        }
      ]
    }

    await this.loadAssets(assetsConfig)
  }

  /**
   * 清除所有纹理
   */
  unloadAll() {
    this.textures.forEach((texture, name) => {
      Assets.unload(name)
    })
    this.spritesheets.forEach((sheet, name) => {
      Assets.unload(name)
    })
    this.textures.clear()
    this.spritesheets.clear()
    this.isLoaded = false
  }
}

// 导出单例
export default new TextureManager()
