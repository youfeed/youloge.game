/**
 * 瓦片地图类
 * 使用图块集渲染地图
 */
import { Container, Sprite } from 'pixi.js'
import TextureManager from './TextureManager.js'

export class Tilemap extends Container {
  constructor(config = {}) {
    super()

    this.tileSize = config.tileSize || 64
    this.tileWidth = config.tileWidth || 20
    this.tileHeight = config.tileHeight || 20
    this.mapData = config.mapData || []
    this.spritesheet = config.spritesheet || '/gfx/Overworld.json'
    this.tileTypes = config.tileTypes || {}

    this.tiles = []
    this.tileTextures = new Map()
  }

  /**
   * 加载图块集纹理
   */
  async loadTextures() {
    const sheet = TextureManager.spritesheets.get(this.spritesheet)
    if (sheet && sheet.textures) {
      // 缓存所有图块纹理
      Object.keys(sheet.textures).forEach(key => {
        this.tileTextures.set(key, sheet.textures[key])
      })
    }
  }

  /**
   * 创建地图
   */
  create() {
    this.removeChildren()
    this.tiles = []

    for (let y = 0; y < this.tileHeight; y++) {
      for (let x = 0; x < this.tileWidth; x++) {
        const tileType = this.mapData[y][x]
        const tile = this.createTile(tileType, x, y)
        if (tile) {
          this.addChild(tile)
          this.tiles.push(tile)
        }
      }
    }
  }

  /**
   * 创建单个地块
   * @param {number} type - 地块类型
   * @param {number} x - 网格X坐标
   * @param {number} y - 网格Y坐标
   * @returns {Sprite|null}
   */
  createTile(type, x, y) {
    const tileInfo = this.tileTypes[type]
    if (!tileInfo) {
      console.warn(`未知地块类型: ${type}`)
      return null
    }

    // 获取纹理
    let texture = this.tileTextures.get(tileInfo.texture)
    if (!texture) {
      // 如果没有指定纹理,使用默认纹理
      texture = this.tileTextures.get('ground_0')
    }

    if (!texture) {
      console.warn(`纹理不存在: ${tileInfo.texture}`)
      return null
    }

    // 创建精灵
    const sprite = new Sprite(texture)
    sprite.x = x * this.tileSize
    sprite.y = y * this.tileSize
    sprite.width = this.tileSize
    sprite.height = this.tileSize

    // 存储地块信息
    sprite.tileX = x
    sprite.tileY = y
    sprite.tileType = type
    sprite.walkable = tileInfo.walkable !== false

    return sprite
  }

  /**
   * 根据像素坐标获取地块
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @returns {Sprite|null}
   */
  getTileAt(x, y) {
    const tileX = Math.floor(x / this.tileSize)
    const tileY = Math.floor(y / this.tileSize)

    if (tileX < 0 || tileX >= this.tileWidth || tileY < 0 || tileY >= this.tileHeight) {
      return null
    }

    return this.tiles.find(tile => tile.tileX === tileX && tile.tileY === tileY)
  }

  /**
   * 检测碰撞
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {number} radius - 碰撞半径
   * @returns {boolean}
   */
  checkCollision(x, y, radius = 16) {
    const tileX = Math.floor(x / this.tileSize)
    const tileY = Math.floor(y / this.tileSize)

    // 检查周围9个地块
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const checkX = tileX + dx
        const checkY = tileY + dy

        if (checkX < 0 || checkX >= this.tileWidth || checkY < 0 || checkY >= this.tileHeight) {
          return true
        }

        const tile = this.getTileAt(checkX * this.tileSize, checkY * this.tileSize)
        if (tile && !tile.walkable) {
          // 简单的矩形碰撞检测
          const tileLeft = checkX * this.tileSize
          const tileRight = tileLeft + this.tileSize
          const tileTop = checkY * this.tileSize
          const tileBottom = tileTop + this.tileSize

          const playerLeft = x - radius
          const playerRight = x + radius
          const playerTop = y - radius
          const playerBottom = y + radius

          if (playerRight > tileLeft && playerLeft < tileRight &&
              playerBottom > tileTop && playerTop < tileBottom) {
            return true
          }
        }
      }
    }

    return false
  }

  /**
   * 更新地块类型
   * @param {number} x - 网格X坐标
   * @param {number} y - 网格Y坐标
   * @param {number} type - 新的地块类型
   */
  updateTile(x, y, type) {
    const tile = this.tiles.find(t => t.tileX === x && t.tileY === y)
    if (tile) {
      const newTile = this.createTile(type, x, y)
      if (newTile) {
        this.removeChild(tile)
        this.addChild(newTile)
        const index = this.tiles.indexOf(tile)
        if (index > -1) {
          this.tiles[index] = newTile
        }
      }
    }
  }
}
