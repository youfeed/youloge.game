/**
 * 游戏主场景 - 包含地图和玩家
 */
import { Sprite, Text, Container, Assets, Graphics, Texture } from 'pixi.js'
import { BaseScene } from './BaseScene.js'
import { Player } from '../entities/Player.js'
import { InputManager } from '../utils/InputManager.js'
import mapConfig from '../../config/mapConfig.json'
import tilemapConfig from '../../config/tilemapConfig.json'
import roguelikeConfig from '../../config/roguelikeConfig.json'

export class GameScene extends BaseScene {
  setup() {
    this.inputManager = new InputManager()
    this.player = null
    this.mapContainer = null
    this.spritesheet = null
    this.tileSize = mapConfig.tileSize
    this.mapWidth = 1000
    this.mapHeight = 1000

    // 动态瓦片系统
    this.visibleTiles = new Map() // 存储当前可见的瓦片 { "x_y": Tile }
    this.lastCameraTileX = 0
    this.lastCameraTileY = 0
    this.renderRadiusX = 20 // 左右各渲染20个瓦片(共40列)
    this.renderRadiusY = 15 // 上下各渲染15个瓦片(共30行)

    // 地图种子系统
    this.mapSeed = 12345 // 地图种子,可修改以生成不同的地图
    this.permutationTable = this.generatePermutationTable()

    this.camera = { x: 0, y: 0 }
    this.debugText = null
    this.cameraEdgeThreshold = 50 // 鼠标边缘触发阈值
    this.cameraScrollSpeed = 8 // 摄像机滚动速度
    this.tileTextures = new Map()
    this.mouseCursor = null
    this.isMouseInWindow = true // 鼠标是否在窗口内
    this.ticker = null // 保存 ticker 引用

    // 鼠标点击移动目标点
    this.targetPosition = null
    this.isMovingToTarget = false

    // 背包按键状态(防抖)
    this.inventoryKeyPressed = false

    // 背包状态
    this.inventoryOpen = false
    this.inventoryOverlay = null
    this.inventorySlots = []

    // 模拟玩家背包数据
    this.items = [
      { id: 1, name: '勇者皮肤', type: 'skin', icon: '🗡️', rarity: 'rare' },
      { id: 2, name: '生命药水', type: 'item', icon: '❤️', rarity: 'common', count: 5 },
      { id: 3, name: '魔法药水', type: 'item', icon: '💙', rarity: 'common', count: 3 },
      { id: 4, name: '法师皮肤', type: 'skin', icon: '🪄', rarity: 'rare' },
      { id: 5, name: '战士皮肤', type: 'skin', icon: '🛡️', rarity: 'common' },
      { id: 6, name: '新手礼包', type: 'pack', icon: '🎁', rarity: 'epic' },
      { id: 7, name: '神秘宝箱', type: 'item', icon: '📦', rarity: 'legendary' },
      { id: 8, name: '加速药水', type: 'item', icon: '⚡', rarity: 'common', count: 2 }
    ]

    // 销毁标志
    this.isDestroyed = false
  }

  /**
   * 生成排列表(用于 Perlin Noise)
   */
  generatePermutationTable() {
    const table = []
    for (let i = 0; i < 256; i++) {
      table[i] = i
    }

    // 洗牌算法
    for (let i = 255; i > 0; i--) {
      const j = Math.floor((Math.random() * this.mapSeed) % (i + 1))
      const temp = table[i]
      table[i] = table[j]
      table[j] = temp
    }

    // 复制两次以避免边界检查
    return [...table, ...table]
  }

  /**
   * 2D Perlin Noise 噪声函数
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @returns {number} 噪声值 (0-1)
   */
  noise2D(x, y) {
    const X = Math.floor(x) & 255
    const Y = Math.floor(y) & 255
    x -= Math.floor(x)
    y -= Math.floor(y)

    const u = this.fade(x)
    const v = this.fade(y)

    const A = this.permutationTable[X] + Y
    const B = this.permutationTable[X + 1] + Y

    return this.lerp(
      v,
      this.lerp(
        u,
        this.grad(this.permutationTable[A], x, y),
        this.grad(this.permutationTable[B], x - 1, y)
      ),
      this.lerp(
        u,
        this.grad(this.permutationTable[A + 1], x, y - 1),
        this.grad(this.permutationTable[B + 1], x - 1, y - 1)
      )
    )
  }

  /**
   * 淡入淡出函数
   */
  fade(t) {
    return t * t * t * (t * (t * 6 - 15) + 10)
  }

  /**
   * 线性插值
   */
  lerp(t, a, b) {
    return a + t * (b - a)
  }

  /**
   * 梯度函数
   */
  grad(hash, x, y) {
    const h = hash & 15
    const u = h < 8 ? x : y
    const v = h < 4 ? y : h === 12 || h === 14 ? x : 0
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v)
  }

  async create() {
    console.log('GameScene 创建开始...')

    // 创建地图容器
    this.mapContainer = new Container()
    this.addChild(this.mapContainer)
    console.log('地图容器已创建,添加到场景')

    // 加载图块集
    await this.loadSpritesheet()

    console.log('已加载纹理数量:', this.tileTextures.size)
    console.log('可用纹理:', Array.from(this.tileTextures.keys()))

    // 创建玩家(现在是异步的)
    await this.createPlayer()
    console.log('玩家创建完成')

    // 初始化摄像机到玩家位置
    this.resetCamera()

    // 创建可见的瓦片
    this.updateVisibleTiles()

    // 创建鼠标光标
    this.createMouseCursor()
    console.log('鼠标光标创建完成')

    // 创建调试文本
    this.debugText = new Text({
      text: 'WASD 或 方向键移动',
      style: {
        fontSize: 16,
        fill: 0xffffff,
        fontFamily: 'Arial'
      }
    })
    this.debugText.x = 10
    this.debugText.y = 10
    this.addChild(this.debugText)
    console.log('调试文本创建完成')

    // 创建 UI 按钮
    this.createUIButtons()
    console.log('UI按钮创建完成')

    // 将鼠标光标添加到地图容器,而不是场景
    // 这样它的坐标系统就和地图一致了
    this.mapContainer.addChild(this.mouseCursor)

    // 监听鼠标进入/离开窗口事件
    this.setupMouseEvents()

    // 启动游戏循环
    const self = this
    this.ticker = this.app.ticker.add((ticker) => {
      const delta = ticker.deltaMS / 16.67 // 转换为帧相关的delta值(约等于1时为60fps)
      self.update(delta)
    })
    console.log('GameScene 创建完成')
  }

  /**
   * 加载精灵图集
   */
  async loadSpritesheet() {
    try {
      console.log('开始加载图块集...')

      // 使用 PixiJS v8 的 Assets API 加载精灵表
      const spritesheetData = await Assets.load({
        src: '/gfx/Overworld.json',
        data: { parseAs: 'spritesheet' }
      })

      console.log('图块集数据加载成功:', spritesheetData)

      // PixiJS v8 可能会自动解析并返回纹理对象
      if (spritesheetData) {
        // 尝试不同的属性名来获取纹理
        const textures = spritesheetData.textures || spritesheetData.data?.textures || spritesheetData

        if (typeof textures === 'object' && !Array.isArray(textures)) {
          Object.entries(textures).forEach(([key, texture]) => {
            this.tileTextures.set(key, texture)
          })
          console.log('✓ 图块集加载完成,纹理数量:', this.tileTextures.size)
          console.log('可用的纹理名称:', Array.from(this.tileTextures.keys()))
        } else {
          console.warn('纹理数据格式不正确:', typeof textures)
        }
      }

      this.spritesheet = spritesheetData
    } catch (error) {
      console.error('✗ 图块集加载失败:', error)
      console.error('错误堆栈:', error.stack)

      // 创建一个备用纹理用于测试
      const fallbackTexture = await this.createFallbackTexture()
      if (fallbackTexture) {
        this.tileTextures.set('ground_0', fallbackTexture)
        this.tileTextures.set('ground_1', fallbackTexture)
        this.tileTextures.set('wall_0', fallbackTexture)
        console.log('已创建备用纹理')
      }
    }
  }

  /**
   * 创建备用纹理
   */
  async createFallbackTexture() {
    try {
      // 创建一个简单的纹理
      const canvas = document.createElement('canvas')
      canvas.width = 16
      canvas.height = 16
      const ctx = canvas.getContext('2d')

      // 填充背景
      ctx.fillStyle = '#4a4a6a'
      ctx.fillRect(0, 0, 16, 16)

      // 添加边框
      ctx.strokeStyle = '#333333'
      ctx.strokeRect(0, 0, 16, 16)

      return Texture.from(canvas)
    } catch (error) {
      console.error('创建备用纹理失败:', error)
      return null
    }
  }

  /**
   * 获取玩家动画纹理
   * @returns {Object} 动画纹理对象
   */
  getPlayerAnimationTextures() {
    const idleTextures = []
    const walkTextures = []

    // 获取待机动画帧
    for (let i = 0; i < 2; i++) {
      const texture = this.tileTextures.get(`player_idle_${i}`)
      if (texture) {
        idleTextures.push(texture)
      }
    }

    // 获取行走动画帧
    for (let i = 0; i < 3; i++) {
      const texture = this.tileTextures.get(`player_walk_${i}`)
      if (texture) {
        walkTextures.push(texture)
      }
    }

    return {
      idle: idleTextures,
      walk: walkTextures
    }
  }

  /**
   * 生成随机地图数据(按需生成,使用 Perlin Noise)
   * @param {number} tileX - 瓦片网格X坐标
   * @param {number} tileY - 瓦片网格Y坐标
   * @returns {number} 地块类型
   */
  getTileType(tileX, tileY) {
    // 边界为墙
    if (tileX < 0 || tileX >= this.mapWidth || tileY < 0 || tileY >= this.mapHeight) {
      return 10
    }

    // 使用 Perlin Noise 生成地形
    const scale = 0.02 // 噪声缩放,值越小地形越平缓
    const noise = this.noise2D(tileX * scale, tileY * scale)

    // 将噪声值(-1到1)映射到0-1
    const normalizedNoise = (noise + 1) / 2

    // 边界区域为墙
    if (tileX < 10 || tileX >= this.mapWidth - 10 ||
        tileY < 10 || tileY >= this.mapHeight - 10) {
      return 10
    }

    // 根据噪声值确定地形
    // 添加一些随机性,使用噪声值+位置偏移
    const randomOffset = (Math.sin(tileX * tileY * 0.1) + 1) / 2
    const combinedValue = normalizedNoise * 0.7 + randomOffset * 0.3

    if (combinedValue < 0.4) {
      // 水域 - 低洼地
      return 20 + Math.floor(Math.abs(noise * 2) % 4) // water_0 to water_3
    } else if (combinedValue < 0.5) {
      // 沙滩 - 水陆交界
      return 1 // ground_1
    } else if (combinedValue < 0.7) {
      // 草地 - 主要地面
      return Math.floor(noise * 3) % 4 // ground_0 to ground_3
    } else if (combinedValue < 0.85) {
      // 森林 - 高地
      return 30 // tree
    } else if (combinedValue < 0.95) {
      // 山地 - 高海拔
      return 31 // rock
    } else {
      // 墙壁/障碍 - 最高点
      return 10 + Math.floor(Math.abs(noise * 3) % 4) // wall_0 to wall_3
    }
  }

  /**
   * 创建玩家
   */
  async createPlayer() {
    // 先加载 Roguelike 角色素材
    console.log('开始加载 Roguelike 角色素材...')

    try {
      const roguelikeSpritesheet = await Assets.load({
        src: '/roguelike/spritesheet.json',
        data: { parseAs: 'spritesheet' }
      })

      console.log('Roguelike 素材加载成功!')
      console.log('可用纹理:', Object.keys(roguelikeSpritesheet.textures || {}))

      // 玩家在 1000,1000 位置
      const playerX = 1000
      const playerY = 1000

      this.player = new Player({
        x: playerX,
        y: playerY,
        speed: 5,
        health: 100
      })

      // 设置动画纹理
      const textures = roguelikeSpritesheet.textures || {}

      const idleTextures = [
        textures.player_idle_0,
        textures.player_idle_1,
        textures.player_idle_2,
        textures.player_idle_3
      ].filter(t => t !== undefined)

      const walkTextures = [
        textures.player_walk_down_0,
        textures.player_walk_down_1
      ].filter(t => t !== undefined)

      if (idleTextures.length > 0 && walkTextures.length > 0) {
        await this.player.setAnimationTextures({
          idle: idleTextures,
          walk: walkTextures
        })
        console.log('✓ 玩家动画纹理设置成功')
      } else {
        console.warn('⚠️ 部分纹理未找到,使用默认精灵')
      }

      console.log('玩家创建完成,位置:', this.player.x, this.player.y, 'children数量:', this.player.children.length)

      // 确保玩家最后添加,在最上层
      this.mapContainer.addChild(this.player)
      console.log('玩家已添加到地图容器,玩家可见性:', this.player.visible, '透明度:', this.player.alpha)

    } catch (error) {
      console.error('✗ 加载 Roguelike 素材失败:', error)
      console.log('使用默认素材创建玩家...')

      // 如果加载失败,使用默认素材
      const playerX = 1000
      const playerY = 1000

      this.player = new Player({
        x: playerX,
        y: playerY,
        speed: 5,
        health: 100
      })

      this.mapContainer.addChild(this.player)
    }
  }



  /**
   * 创建鼠标光标
   */
  createMouseCursor() {
    // 创建一个简单的十字光标
    const cursor = new Graphics()
    cursor.rect(-8, -8, 16, 16)
    cursor.stroke({ width: 2, color: 0xffff00 })
    cursor.circle(0, 0, 4)
    cursor.fill(0xff0000)

    this.mouseCursor = cursor
    // 不在这里添加,在 create() 中添加到 mapContainer
  }

  /**
   * 设置鼠标事件监听
   */
  setupMouseEvents() {
    // 鼠标离开窗口
    window.addEventListener('mouseout', () => {
      this.isMouseInWindow = false
    })

    // 鼠标进入窗口
    window.addEventListener('mouseover', () => {
      this.isMouseInWindow = true
    })

    // 右键点击移动
    this.mapContainer.eventMode = 'static'
    this.mapContainer.on('rightdown', (event) => {
      // 阻止默认右键菜单
      event.stopPropagation()
      event.stopImmediatePropagation()

      // 将屏幕坐标转换为地图坐标
      // event.global.x/y 是相对于 canvas 的坐标
      // 与 updateMouseCursor 中的转换方式一致
      const worldX = event.global.x + this.camera.x
      const worldY = event.global.y + this.camera.y

      // 设置目标位置
      this.targetPosition = { x: worldX, y: worldY }
      this.isMovingToTarget = true

      // 创建点击效果
      this.createClickEffect(worldX, worldY)

      console.log(`右键点击,目标位置: (${Math.floor(worldX)}, ${Math.floor(worldY)}), 屏幕坐标: (${event.global.x}, ${event.global.y}), 摄像机: (${this.camera.x}, ${this.camera.y})`)
    })

    // 屏蔽整个场景的右键菜单
    this.eventMode = 'static'
    this.on('rightdown', (event) => {
      event.stopPropagation()
      event.stopImmediatePropagation()
    })

    // 同时屏蔽浏览器的默认右键菜单
    this.app.view.addEventListener('contextmenu', (event) => {
      event.preventDefault()
      event.stopPropagation()
    })
  }

  /**
   * 创建点击效果
   */
  createClickEffect(x, y) {
    const effect = new Graphics()
    effect.circle(0, 0, 15)
    effect.stroke({ width: 2, color: 0x00ff00, alpha: 1 })

    effect.x = x
    effect.y = y
    this.mapContainer.addChild(effect)

    // 简单的动画效果
    let scale = 1
    let alpha = 1
    const animate = () => {
      // 检查 effect 是否还存在（场景可能已被销毁）
      if (!effect || !effect.scale) return

      scale += 0.1
      alpha -= 0.05
      effect.scale.set(scale)
      effect.alpha = alpha

      if (alpha > 0) {
        requestAnimationFrame(animate)
      } else {
        if (effect && !effect.destroyed) {
          effect.destroy()
        }
      }
    }
    animate()
  }

  /**
   * 创建 UI 按钮
   */
  createUIButtons() {
    const buttonPadding = 10
    const buttonWidth = 100
    const buttonHeight = 40

    // 退出按钮
    const exitBtn = this.createButton(
      '退出',
      this.app.screen.width - buttonPadding - buttonWidth / 2,
      buttonPadding + buttonHeight / 2,
      buttonWidth,
      buttonHeight,
      0xf44336,
      () => {
        console.log('退出游戏,返回大厅')
        this.app.game.switchScene('LobbyScene')
      }
    )
    this.addChild(exitBtn)

    // 背包按钮
    const inventoryBtn = this.createButton(
      '背包',
      buttonPadding + buttonWidth / 2,
      buttonPadding + buttonHeight / 2,
      buttonWidth,
      buttonHeight,
      0x2196F3,
      () => {
        console.log('打开/关闭背包')
        this.toggleInventory()
      }
    )
    this.addChild(inventoryBtn)
  }

  /**
   * 创建按钮
   */
  createButton(text, x, y, width, height, color, onClick) {
    const container = new Container()

    const bg = new Graphics()
    bg.roundRect(-width / 2, -height / 2, width, height, 8)
    bg.fill(color)

    const hoverBg = new Graphics()
    hoverBg.roundRect(-width / 2, -height / 2, width, height, 8)
    hoverBg.fill({ color: color, alpha: 0.5 })
    hoverBg.visible = false

    const buttonText = new Text({
      text: text,
      style: {
        fontSize: 18,
        fill: 0xffffff,
        fontFamily: 'Arial',
        align: 'center',
        fontWeight: 'bold'
      }
    })
    buttonText.anchor.set(0.5)

    container.addChild(bg)
    container.addChild(hoverBg)
    container.addChild(buttonText)

    container.x = x
    container.y = y

    container.eventMode = 'static'
    container.cursor = 'pointer'

    container.on('pointerover', () => {
      hoverBg.visible = true
      bg.alpha = 0.8
    })

    container.on('pointerout', () => {
      hoverBg.visible = false
      bg.alpha = 1
    })

    container.on('pointerdown', onClick)

    return container
  }

  /**
   * 更新可见的瓦片
   */
  updateVisibleTiles() {
    // 检查场景是否被销毁
    if (!this.mapContainer || this.mapContainer.destroyed) return

    // 检查摄像机坐标是否有效
    if (isNaN(this.camera.x) || isNaN(this.camera.y)) {
      console.error('updateVisibleTiles: 摄像机坐标为 NaN')
      return
    }

    // 计算摄像机所在的瓦片坐标
    const cameraTileX = Math.floor(this.camera.x / this.tileSize)
    const cameraTileY = Math.floor(this.camera.y / this.tileSize)

    // 如果摄像机瓦片位置没有变化,不需要更新
    if (cameraTileX === this.lastCameraTileX && cameraTileY === this.lastCameraTileY) {
      return
    }

    this.lastCameraTileX = cameraTileX
    this.lastCameraTileY = cameraTileY

    // 移除不在视野内的瓦片
    const toRemove = []
    for (const [key, tile] of this.visibleTiles) {
      const [tileX, tileY] = key.split('_').map(Number)
      if (tileX < cameraTileX - this.renderRadiusX ||
          tileX > cameraTileX + this.renderRadiusX ||
          tileY < cameraTileY - this.renderRadiusY ||
          tileY > cameraTileY + this.renderRadiusY) {
        toRemove.push(key)
        if (this.mapContainer.children.includes(tile)) {
          this.mapContainer.removeChild(tile)
        }
      }
    }

    toRemove.forEach(key => {
      this.visibleTiles.delete(key)
    })

    // 获取玩家在容器中的索引,确保玩家在最上层
    const playerIndex = this.player ? this.mapContainer.children.indexOf(this.player) : -1

    // 添加新的可见瓦片
    for (let dy = -this.renderRadiusY; dy <= this.renderRadiusY; dy++) {
      for (let dx = -this.renderRadiusX; dx <= this.renderRadiusX; dx++) {
        const tileX = cameraTileX + dx
        const tileY = cameraTileY + dy
        const key = `${tileX}_${tileY}`

        if (!this.visibleTiles.has(key)) {
          const tileType = this.getTileType(tileX, tileY)
          const tile = this.createTile(tileType, tileX, tileY)
          this.visibleTiles.set(key, tile)

          // 添加到玩家下面(如果玩家存在)
          if (playerIndex !== -1) {
            this.mapContainer.addChildAt(tile, playerIndex)
          } else {
            this.mapContainer.addChild(tile)
          }
        }
      }
    }
  }

  /**
   * 创建单个地块
   * @param {number} type - 地块类型
   * @param {number} x - 网格X坐标
   * @param {number} y - 网格Y坐标
   */
  createTile(type, x, y) {
    const size = this.tileSize
    const pixelX = x * size
    const pixelY = y * size

    // 获取地块配置
    const tileInfo = tilemapConfig.tileTypes[type]
    const textureName = tileInfo?.texture || 'ground_0'
    const texture = this.tileTextures.get(textureName)

    let sprite

    if (texture) {
      // 使用图块集纹理
      sprite = new Sprite(texture)
      sprite.x = pixelX
      sprite.y = pixelY
      sprite.width = size
      sprite.height = size
    } else {
      // 如果纹理不存在,创建默认图形地块
      console.warn(`纹理不存在: ${textureName}, 使用默认地块`)
      sprite = this.createDefaultTile(tileInfo?.type || 'ground', x, y, pixelX, pixelY, size)
    }

    // 存储地块信息
    sprite.tileX = x
    sprite.tileY = y
    sprite.tileType = type
    sprite.walkable = tileInfo?.walkable !== false

    return sprite
  }

  /**
   * 创建默认地块(当纹理加载失败时)
   */
  createDefaultTile(type, tileX, tileY, pixelX, pixelY, size) {
    const graphics = new Graphics()
    graphics.rect(0, 0, size, size)

    // 根据类型设置颜色
    switch (type) {
      case 'wall':
        graphics.fill(0x2a2a4a)
        break
      case 'water':
        graphics.fill(0x3a6a8a)
        break
      case 'obstacle':
        graphics.fill(0x5a5a7a)
        break
      case 'building':
        graphics.fill(0x6a6a9a)
        break
      default:
        graphics.fill(0x4a4a6a)
    }

    graphics.rect(0, 0, size, size)
    graphics.stroke({ width: 1, color: 0x333333 })

    graphics.x = pixelX
    graphics.y = pixelY

    return graphics
  }

  /**
   * 创建默认纹理(用于纹理加载失败时的后备方案)
   */
  createDefaultTexture() {
    const graphics = new Graphics()
    graphics.rect(0, 0, 16, 16)
    graphics.fill(0x4a4a6a)
    return graphics
  }



  /**
   * 获取玩家所在地块
   * @returns {Object} 地块信息
   */
  getPlayerTile() {
    // 保存 player 引用，避免在执行期间被销毁
    const player = this.player
    if (!player) {
      return null
    }

    const playerX = player.x || 0
    const playerY = player.y || 0

    const tileX = Math.floor(playerX / this.tileSize)
    const tileY = Math.floor(playerY / this.tileSize)

    if (tileX < 0 || tileX >= this.mapWidth || tileY < 0 || tileY >= this.mapHeight) {
      return null
    }

    const tileType = this.getTileType(tileX, tileY)

    return {
      x: tileX,
      y: tileY,
      type: tileType !== undefined ? tileType : 0
    }
  }

  /**
   * 检测碰撞
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @returns {boolean} 是否可通行
   */
  checkCollision(x, y) {
    const playerRadius = 16
    const tileX = Math.floor(x / this.tileSize)
    const tileY = Math.floor(y / this.tileSize)

    // 检查周围9个地块
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const checkX = tileX + dx
        const checkY = tileY + dy

        // 获取地块类型
        const tileType = this.getTileType(checkX, checkY)
        const tileInfo = tilemapConfig.tileTypes[tileType]

        if (tileInfo && !tileInfo.walkable) {
          // 检查玩家是否与不可通行的地块碰撞
          const tileLeft = checkX * this.tileSize
          const tileRight = tileLeft + this.tileSize
          const tileTop = checkY * this.tileSize
          const tileBottom = tileTop + this.tileSize

          const playerLeft = x - playerRadius
          const playerRight = x + playerRadius
          const playerTop = y - playerRadius
          const playerBottom = y + playerRadius

          if (playerRight > tileLeft && playerLeft < tileRight &&
              playerBottom > tileTop && playerTop < tileBottom) {
            return true
          }
        }
      }
    }

    return false
  }

  start() {
    this.inputManager.init()
    // 摄像机已经在 create() 中通过 resetCamera() 初始化了
  }

  /**
   * 每帧更新
   * @param {number} delta - 时间增量
   */
  update(delta) {
    // 检查场景是否被销毁(多层保险)
    if (!this.isLoaded || this.isDestroyed) return

    // 检查输入管理器是否存在
    if (!this.inputManager) return

    // 检查玩家是否存在且坐标有效
    if (!this.player) return

    // 检查玩家坐标是否有效
    if (this.player.x == null || this.player.y == null || isNaN(this.player.x) || isNaN(this.player.y)) {
      console.error('玩家坐标为 null 或 NaN,重置为初始位置 (1000, 1000)!', this.player)
      this.player.x = 1000
      this.player.y = 1000
      return
    }

    // 处理空格键归位视角
    if (this.inputManager.isKeyDown('Space')) {
      this.resetCamera()
    }

    // 处理键盘输入
    let directionX = 0
    let directionY = 0

    if (this.inputManager.isKeyDown('KeyW') || this.inputManager.isKeyDown('ArrowUp')) {
      directionY = -1
    }
    if (this.inputManager.isKeyDown('KeyS') || this.inputManager.isKeyDown('ArrowDown')) {
      directionY = 1
    }
    if (this.inputManager.isKeyDown('KeyA') || this.inputManager.isKeyDown('ArrowLeft')) {
      directionX = -1
    }
    if (this.inputManager.isKeyDown('KeyD') || this.inputManager.isKeyDown('ArrowRight')) {
      directionX = 1
    }

    // 处理 B 键打开背包(不在移动时触发)
    if (this.inputManager.isKeyDown('KeyB') && directionX === 0 && directionY === 0) {
      // 使用防抖,避免连续触发
      if (!this.inventoryKeyPressed) {
        this.inventoryKeyPressed = true
        console.log('打开/关闭背包')
        this.toggleInventory()
      }
    } else {
      this.inventoryKeyPressed = false
    }

    // 如果背包打开,不处理移动
    if (this.inventoryOpen) {
      return
    } else {
      this.inventoryKeyPressed = false
    }

    // 如果有键盘输入,取消鼠标移动目标
    if (directionX !== 0 || directionY !== 0) {
      this.targetPosition = null
      this.isMovingToTarget = false
    }

    // 移动玩家 - 键盘控制
    if (directionX !== 0 || directionY !== 0) {
      // 保存 player 引用,避免在执行期间被销毁
      const player = this.player

      // 调试:检查speed和delta
      if (isNaN(player.speed)) {
        console.error('玩家speed为NaN!', { player: player, config: player.config })
        player.speed = 5
      }
      if (isNaN(delta)) {
        console.error('delta为NaN!', delta)
        return
      }

      const newX = player.x + directionX * player.speed * delta
      const newY = player.y + directionY * player.speed * delta

      // 检查新坐标是否为NaN
      if (isNaN(newX) || isNaN(newY)) {
        console.error('计算的新坐标为 NaN,跳过移动', {
          playerX: player.x,
          playerY: player.y,
          directionX,
          directionY,
          speed: player.speed,
          delta,
          newX,
          newY
        })
        return
      }

      // 分别检测X和Y方向的碰撞
      if (!this.checkCollision(newX, player.y)) {
        player.x = newX
      }
      if (!this.checkCollision(player.x, newY)) {
        player.y = newY
      }

      player.move(directionX, directionY)
    } else if (this.isMovingToTarget && this.targetPosition) {
      // 移动玩家 - 鼠标右键点击移动
      this.movePlayerToTarget(delta)
    } else {
      // 没有按键时,停止玩家移动
      if (this.player) this.player.stop()
    }

    // 更新玩家
    if (this.player) this.player.update(delta)

    // 处理鼠标边缘移动摄像机(自由移动,不跟随玩家)
    this.handleMouseCamera()

    // 更新动态瓦片(当摄像机移动时)
    this.updateVisibleTiles()

    // 更新调试信息
    const player = this.player
    if (!player) return
    const tile = this.getPlayerTile()
    let debugInfo = `玩家: (${Math.round(player.x)}, ${Math.round(player.y)})\n`

    if (tile) {
      debugInfo += `地块: (${tile.x}, ${tile.y}) 类型: ${tile.type}\n`
    } else {
      debugInfo += `地块: null\n`
    }

    debugInfo += `WASD:移动玩家\n空格:视角归位\n鼠标边缘:移动视角\n摄像机: (${Math.round(this.camera.x)}, ${Math.round(this.camera.y)})\n`
    debugInfo += `地图容器子元素: ${this.mapContainer.children.length}`

    this.debugText.text = debugInfo

    // 更新鼠标光标位置
    this.updateMouseCursor()

    // 更新摄像机
    this.mapContainer.x = -this.camera.x
    this.mapContainer.y = -this.camera.y

    // 临时调试:输出地图容器位置
    if (Math.random() < 0.01) { // 减少 console 输出频率
      console.log('地图容器位置:', this.mapContainer.x, this.mapContainer.y, '摄像机:', this.camera.x, this.camera.y)
    }
  }

  /**
   * 更新鼠标光标位置
   */
  updateMouseCursor() {
    if (this.mouseCursor && this.inputManager && !this.mouseCursor.destroyed) {
      const mouseX = this.inputManager.mouse.x
      const mouseY = this.inputManager.mouse.y

      // 转换为世界坐标(加上摄像机偏移)
      const worldX = mouseX + this.camera.x
      const worldY = mouseY + this.camera.y

      this.mouseCursor.x = worldX
      this.mouseCursor.y = worldY
    }
  }

  /**
   * 更新摄像机位置(跟随玩家)
   * 不限制地图边界,允许无限地图
   */
  updateCamera() {
    const player = this.player
    if (!player) return

    // 摄像机居中于玩家
    const playerX = player.x || 0
    const playerY = player.y || 0
    const screenWidth = this.app.screen.width || 0
    const screenHeight = this.app.screen.height || 0

    this.camera.x = playerX - screenWidth / 2
    this.camera.y = playerY - screenHeight / 2

    // 调试:检测 NaN
    if (isNaN(this.camera.x) || isNaN(this.camera.y)) {
      console.error('摄像机坐标变为 NaN! player:', playerX, playerY, 'screen:', screenWidth, screenHeight)
      // 重置为 0
      this.camera.x = 0
      this.camera.y = 0
    }
  }

  /**
   * 重置摄像机位置(归位到玩家中心)
   */
  resetCamera() {
    const player = this.player
    if (player) {
      // 检查玩家坐标是否有效
      if (isNaN(player.x) || isNaN(player.y)) {
        console.error('resetCamera: 玩家坐标为 NaN', player)
        return
      }

      // 检查屏幕尺寸是否有效
      if (!this.app.screen || isNaN(this.app.screen.width) || isNaN(this.app.screen.height)) {
        console.error('resetCamera: 屏幕尺寸无效', this.app.screen)
        return
      }

      // 摄像机居中于玩家
      this.camera.x = player.x - this.app.screen.width / 2
      this.camera.y = player.y - this.app.screen.height / 2

      console.log('摄像机重置到:', this.camera.x, this.camera.y, '玩家位置:', player.x, player.y)

      // 立即更新可见瓦片
      this.updateVisibleTiles()
    }
  }

  /**
   * 移动玩家到目标点(鼠标右键点击)
   */
  movePlayerToTarget(delta) {
    if (!this.targetPosition || !this.player) return

    // 保存 player 引用,避免在执行期间被销毁
    const player = this.player
    const targetPosition = this.targetPosition

    const dx = targetPosition.x - player.x
    const dy = targetPosition.y - player.y
    const distance = Math.sqrt(dx * dx + dy * dy)

    // 如果距离很近,停止移动
    if (distance < 5) {
      this.isMovingToTarget = false
      this.targetPosition = null
      player.stop()
      return
    }

    // 计算移动方向
    const directionX = dx / distance
    const directionY = dy / distance

    const speed = player.speed
    const moveDistance = speed * delta

    // 检查是否会在这一帧到达目标
    if (moveDistance >= distance) {
      player.x = targetPosition.x
      player.y = targetPosition.y
      player.stop()
      this.isMovingToTarget = false
      this.targetPosition = null
    } else {
      const newX = player.x + directionX * moveDistance
      const newY = player.y + directionY * moveDistance

      // 分别检测X和Y方向的碰撞
      if (!this.checkCollision(newX, player.y)) {
        player.x = newX
      }
      if (!this.checkCollision(player.x, newY)) {
        player.y = newY
      }

      // 更新玩家移动方向(用于动画)
      player.move(directionX, directionY)
    }
  }

  /**
   * 处理鼠标边缘移动摄像机
   * 支持对角线移动,鼠标离开窗口时停止
   */
  handleMouseCamera() {
    // 鼠标离开窗口时不移动摄像机
    if (!this.isMouseInWindow) {
      return
    }

    // 检查输入管理器是否存在
    if (!this.inputManager || !this.inputManager.mouse) return

    const mouseX = this.inputManager.mouse.x
    const mouseY = this.inputManager.mouse.y
    const screenWidth = this.app.screen.width
    const screenHeight = this.app.screen.height
    const threshold = this.cameraEdgeThreshold

    let cameraMoveX = 0
    let cameraMoveY = 0

    // 检测鼠标是否在边缘区域
    if (mouseX < threshold) {
      cameraMoveX = -this.cameraScrollSpeed
    } else if (mouseX > screenWidth - threshold) {
      cameraMoveX = this.cameraScrollSpeed
    }

    if (mouseY < threshold) {
      cameraMoveY = -this.cameraScrollSpeed
    } else if (mouseY > screenHeight - threshold) {
      cameraMoveY = this.cameraScrollSpeed
    }

    // 如果需要移动摄像机(支持对角线)
    if (cameraMoveX !== 0 || cameraMoveY !== 0) {
      // 对角线移动时速度保持一致(归一化)
      if (cameraMoveX !== 0 && cameraMoveY !== 0) {
        const length = Math.sqrt(cameraMoveX * cameraMoveX + cameraMoveY * cameraMoveY)
        cameraMoveX = (cameraMoveX / length) * this.cameraScrollSpeed
        cameraMoveY = (cameraMoveY / length) * this.cameraScrollSpeed
      }

      this.camera.x += cameraMoveX
      this.camera.y += cameraMoveY
    }
  }

  onResize() {
    this.updateCamera()
  }

  /**
   * 切换背包显示
   */
  toggleInventory() {
    if (this.inventoryOpen) {
      this.closeInventory()
    } else {
      this.openInventory()
    }
  }

  /**
   * 打开背包
   */
  openInventory() {
    if (this.inventoryOpen) return

    this.inventoryOpen = true
    this.createInventoryOverlay()
  }

  /**
   * 关闭背包
   */
  closeInventory() {
    if (!this.inventoryOpen) return

    this.inventoryOpen = false
    if (this.inventoryOverlay) {
      this.inventoryOverlay.destroy()
      this.inventoryOverlay = null
    }
    this.inventorySlots = []
  }

  /**
   * 创建背包遮罩层
   */
  createInventoryOverlay() {
    const overlay = new Container()
    overlay.zIndex = 1000 // 确保在最上层

    // 半透明遮罩背景
    const bg = new Graphics()
    bg.rect(0, 0, this.app.screen.width, this.app.screen.height)
    bg.fill({ color: 0x000000, alpha: 0.7 })
    overlay.addChild(bg)

    // 背包面板
    const panel = new Graphics()
    const panelWidth = 800
    const panelHeight = 600
    const panelX = (this.app.screen.width - panelWidth) / 2
    const panelY = (this.app.screen.height - panelHeight) / 2

    panel.roundRect(panelX, panelY, panelWidth, panelHeight, 20)
    panel.fill(0x16213e)
    panel.setStrokeStyle({ width: 3, color: 0x4a90e2 })
    overlay.addChild(panel)

    // 背包标题
    const title = new Text({
      text: '背包',
      style: {
        fontSize: 48,
        fill: 0xffffff,
        fontFamily: 'Arial',
        fontWeight: 'bold'
      }
    })
    title.anchor.set(0.5)
    title.x = this.app.screen.width / 2
    title.y = panelY + 60
    overlay.addChild(title)

    // 创建物品网格
    const cols = 4
    const slotSize = 100
    const gapX = 20
    const gapY = 20
    const gridWidth = cols * slotSize + (cols - 1) * gapX
    const startX = this.app.screen.width / 2 - gridWidth / 2 + slotSize / 2
    const startY = panelY + 120

    this.items.forEach((item, index) => {
      const row = Math.floor(index / cols)
      const col = index % cols

      const x = startX + col * (slotSize + gapX)
      const y = startY + row * (slotSize + gapY)

      const slot = this.createInventorySlot(item, slotSize)
      slot.x = x
      slot.y = y
      overlay.addChild(slot)
      this.inventorySlots.push(slot)
    })

    // 关闭按钮
    const closeBtn = this.createButton(
      '关闭',
      this.app.screen.width / 2,
      panelY + panelHeight - 60,
      160,
      50,
      0xf44336,
      () => {
        this.closeInventory()
      }
    )
    overlay.addChild(closeBtn)

    this.inventoryOverlay = overlay
    this.addChild(overlay)
  }

  /**
   * 创建物品槽
   */
  createInventorySlot(item, size) {
    const container = new Container()

    const rarityColors = {
      common: 0x9E9E9E,
      rare: 0x2196F3,
      epic: 0x9C27B0,
      legendary: 0xFFD700
    }

    const rarityColor = rarityColors[item.rarity] || 0x9E9E9E

    // 背景和边框
    const bg = new Graphics()
    bg.roundRect(-size / 2, -size / 2, size, size, 10)
    bg.fill(0x2a2a4e)
    bg.setStrokeStyle({ width: 3, color: rarityColor })
    container.addChild(bg)

    // 物品图标
    const iconText = new Text({
      text: item.icon,
      style: {
        fontSize: 40,
        fill: 0xffffff,
        fontFamily: 'Arial'
      }
    })
    iconText.anchor.set(0.5)
    iconText.y = -10
    container.addChild(iconText)

    // 物品名称
    const nameText = new Text({
      text: item.name,
      style: {
        fontSize: 14,
        fill: 0xffffff,
        fontFamily: 'Arial',
        align: 'center',
        wordWrap: true,
        wordWrapWidth: size - 10
      }
    })
    nameText.anchor.set(0.5)
    nameText.y = 25
    container.addChild(nameText)

    // 数量(如果有)
    if (item.count && item.count > 1) {
      const countText = new Text({
        text: `x${item.count}`,
        style: {
          fontSize: 18,
          fill: 0xffd700,
          fontFamily: 'Arial',
          fontWeight: 'bold'
        }
      })
      countText.anchor.set(1, 0)
      countText.x = size / 2 - 5
      countText.y = -size / 2 + 5
      container.addChild(countText)
    }

    // 点击事件
    container.eventMode = 'static'
    container.cursor = 'pointer'
    container.on('pointerdown', () => {
      console.log('点击物品:', item.name)
      this.useItem(item)
    })

    return container
  }

  /**
   * 使用物品
   */
  useItem(item) {
    console.log('使用物品:', item.name, item.type)

    // 简单的物品使用逻辑
    if (item.type === 'item' && item.count) {
      item.count--
      if (item.count <= 0) {
        // 从列表中移除
        const index = this.items.indexOf(item)
        if (index > -1) {
          this.items.splice(index, 1)
        }
      }

      // 重新创建背包
      if (this.inventoryOverlay) {
        this.inventoryOverlay.destroy()
        this.inventoryOverlay = null
      }
      this.inventorySlots = []
      this.createInventoryOverlay()
    }
  }

  destroy() {
    // 先标记场景已销毁,立即停止 update 执行
    this.isLoaded = false
    this.isDestroyed = true

    // 停止游戏循环
    if (this.ticker) {
      this.ticker.destroy()
      this.ticker = null
    }

    // 销毁输入管理器
    if (this.inputManager) {
      this.inputManager.destroy()
      this.inputManager = null
    }

    super.destroy()
  }
}
