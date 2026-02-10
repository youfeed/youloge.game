/**
 * 背包场景
 * 显示玩家拥有的道具和物品
 */
import { Container, Graphics, Text } from 'pixi.js'
import { BaseScene } from './BaseScene.js'

export class InventoryScene extends BaseScene {
  setup() {
    this.bg = null
    this.titleText = null
    this.inventoryItems = []
    this.itemSlots = []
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
  }

  async create() {
    this.createBackground()
    this.createTitle()
    this.createInventoryGrid()
    this.createBackButton()
  }

  createBackground() {
    this.bg = new Graphics()
    this.bg.rect(0, 0, this.app.screen.width, this.app.screen.height)
    this.bg.fill(0x1a1a2e)

    this.bg.roundRect(
      this.app.screen.width / 2 - 400,
      100,
      800,
      this.app.screen.height - 200,
      20
    )
    this.bg.fill(0x16213e)

    this.addChild(this.bg)
  }

  createTitle() {
    this.titleText = new Text({
      text: '背包',
      style: {
        fontSize: 48,
        fill: 0xffffff,
        fontFamily: 'Arial',
        align: 'center',
        fontWeight: 'bold'
      }
    })

    this.titleText.anchor.set(0.5)
    this.titleText.x = this.app.screen.width / 2
    this.titleText.y = 150

    this.addChild(this.titleText)
  }

  createInventoryGrid() {
    const cols = 4
    const slotSize = 100
    const gapX = 20
    const gapY = 20
    const gridWidth = cols * slotSize + (cols - 1) * gapX
    const startX = this.app.screen.width / 2 - gridWidth / 2 + slotSize / 2
    const startY = 220

    this.items.forEach((item, index) => {
      const row = Math.floor(index / cols)
      const col = index % cols

      const x = startX + col * (slotSize + gapX)
      const y = startY + row * (slotSize + gapY)

      const slot = this.createItemSlot(item, slotSize)
      slot.x = x
      slot.y = y

      this.addChild(slot)
      this.itemSlots.push(slot)
    })
  }

  createItemSlot(item, size) {
    const container = new Container()

    const rarityColors = {
      common: 0x9E9E9E,
      rare: 0x2196F3,
      epic: 0x9C27B0,
      legendary: 0xFF9800
    }

    const rarityColor = rarityColors[item.rarity] || rarityColors.common

    // 背景槽
    const bg = new Graphics()
    bg.roundRect(-size / 2, -size / 2, size, size, 10)
    bg.fill(0x2a2a4e)

    // 稀有度边框
    const border = new Graphics()
    border.setStrokeStyle({ width: 3, color: rarityColor })
    border.roundRect(-size / 2, -size / 2, size, size, 10)
    border.stroke()

    // 物品图标
    const iconText = new Text({
      text: item.icon,
      style: {
        fontSize: 48,
        fill: 0xffffff,
        fontFamily: 'Arial',
        align: 'center'
      }
    })
    iconText.anchor.set(0.5)
    iconText.y = -10

    // 物品名称
    const nameText = new Text({
      text: item.name,
      style: {
        fontSize: 12,
        fill: 0xffffff,
        fontFamily: 'Arial',
        align: 'center'
      }
    })
    nameText.anchor.set(0.5)
    nameText.y = 25

    // 数量(如果有)
    let countText = null
    if (item.count && item.count > 1) {
      countText = new Text({
        text: `x${item.count}`,
        style: {
          fontSize: 14,
          fill: 0xffd700,
          fontFamily: 'Arial',
          align: 'center',
          fontWeight: 'bold'
        }
      })
      countText.anchor.set(0.5)
      countText.x = size / 2 - 15
      countText.y = size / 2 - 15
    }

    container.addChild(bg)
    container.addChild(border)
    container.addChild(iconText)
    container.addChild(nameText)
    if (countText) {
      container.addChild(countText)
    }

    container.eventMode = 'static'
    container.cursor = 'pointer'

    container.on('pointerover', () => {
      bg.alpha = 0.8
    })

    container.on('pointerout', () => {
      bg.alpha = 1
    })

    container.on('pointerdown', () => {
      console.log(`使用物品: ${item.name}`)
      this.useItem(item)
    })

    return container
  }

  useItem(item) {
    // 显示物品详情或使用物品
    console.log('使用物品:', item.name, item.type)

    // 简单的物品使用逻辑
    if (item.type === 'item' && item.count) {
      item.count--
      console.log(`剩余数量: ${item.count}`)
      // 重新创建背包以更新显示
      this.itemSlots.forEach(slot => slot.destroy())
      this.itemSlots = []
      this.createInventoryGrid()
    }
  }

  createBackButton() {
    const button = this.createButton(
      '返回游戏',
      this.app.screen.width / 2,
      this.app.screen.height - 80,
      160,
      50,
      0x4CAF50,
      () => {
        console.log('返回游戏')
        this.app.game.switchScene('GameScene')
      }
    )

    this.addChild(button)
  }

  createButton(text, x, y, width, height, color, onClick) {
    const container = new Container()

    const bg = new Graphics()
    bg.roundRect(-width / 2, -height / 2, width, height, 10)
    bg.fill(color)

    const hoverBg = new Graphics()
    hoverBg.roundRect(-width / 2, -height / 2, width, height, 10)
    hoverBg.fill({ color: color, alpha: 0.5 })
    hoverBg.visible = false

    const buttonText = new Text({
      text: text,
      style: {
        fontSize: 20,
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

  onResize() {
    if (this.bg) {
      this.bg.clear()
      this.bg.rect(0, 0, this.app.screen.width, this.app.screen.height)
      this.bg.fill(0x1a1a2e)

      this.bg.roundRect(
        this.app.screen.width / 2 - 400,
        100,
        800,
        this.app.screen.height - 200,
        20
      )
      this.bg.fill(0x16213e)
    }

    if (this.titleText) {
      this.titleText.x = this.app.screen.width / 2
    }
  }
}
