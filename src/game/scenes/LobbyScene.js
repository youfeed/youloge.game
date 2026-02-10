/**
 * 游戏大厅场景
 * 提供游戏模式选择、角色选择、商城入口等功能
 */
import { Container, Graphics, Text } from 'pixi.js'
import { BaseScene } from './BaseScene.js'

export class LobbyScene extends BaseScene {
  setup() {
    this.bg = null
    this.titleText = null
    this.playerInfoText = null
    this.buttons = []
  }

  async create() {
    this.createBackground()
    this.createTitle()
    this.createPlayerInfo()
    this.createGameModes()
    this.createNavigationButtons()
  }

  createBackground() {
    this.bg = new Graphics()
    this.bg.beginFill(0x1a1a2e)
    this.bg.drawRect(0, 0, this.app.screen.width, this.app.screen.height)
    this.bg.endFill()

    this.bg.beginFill(0x16213e)
    this.bg.roundRect(
      this.app.screen.width / 2 - 400,
      100,
      800,
      this.app.screen.height - 200,
      20
    )
    this.bg.fill()

    this.addChild(this.bg)
  }

  createTitle() {
    this.titleText = new Text({
      text: '游戏大厅',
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

  createPlayerInfo() {
    this.playerInfoText = new Text({
      text: '玩家: Guest | 金币: 1000 | 等级: 1',
      style: {
        fontSize: 20,
        fill: 0xffd700,
        fontFamily: 'Arial',
        align: 'center'
      }
    })

    this.playerInfoText.anchor.set(0.5)
    this.playerInfoText.x = this.app.screen.width / 2
    this.playerInfoText.y = 200

    this.addChild(this.playerInfoText)
  }

  createGameModes() {
    const modes = [
      { name: '冒险模式', desc: '闯关挑战', color: 0x4CAF50 },
      { name: '竞技模式', desc: 'PvP对战', color: 0x2196F3 },
      { name: '无尽模式', desc: '无尽挑战', color: 0xFF9800 }
    ]

    const startY = 260
    const spacing = 120

    modes.forEach((mode, index) => {
      const button = this.createButton(
        mode.name,
        this.app.screen.width / 2,
        startY + index * spacing,
        300,
        80,
        mode.color,
        () => {
          console.log(`选择模式: ${mode.name}`)
          this.app.game.switchScene('GameScene')
        }
      )

      const descText = new Text({
        text: mode.desc,
        style: {
          fontSize: 14,
          fill: 0xffffff,
          fontFamily: 'Arial',
          align: 'center'
        }
      })
      descText.anchor.set(0.5)
      descText.x = this.app.screen.width / 2 + 120
      descText.y = startY + index * spacing

      this.addChild(button)
      this.addChild(descText)
      this.buttons.push(button)
    })
  }

  createNavigationButtons() {
    const shopBtn = this.createButton(
      '商城',
      150,
      this.app.screen.height - 100,
      120,
      50,
      0x9C27B0,
      () => {
        console.log('进入商城')
        this.app.game.switchScene('ShopScene')
      }
    )

    const settingsBtn = this.createButton(
      '设置',
      this.app.screen.width - 150,
      this.app.screen.height - 100,
      120,
      50,
      0x607D8B,
      () => {
        console.log('打开设置')
      }
    )

    const rankingBtn = this.createButton(
      '排行榜',
      this.app.screen.width - 150,
      50,
      120,
      50,
      0x795548,
      () => {
        console.log('查看排行榜')
      }
    )

    this.addChild(shopBtn)
    this.addChild(settingsBtn)
    this.addChild(rankingBtn)
    this.buttons.push(shopBtn, settingsBtn, rankingBtn)
  }

  createButton(text, x, y, width, height, color, onClick) {
    const container = new Container()

    const bg = new Graphics()
    bg.beginFill(color)
    bg.roundRect(0, 0, width, height, 10)
    bg.fill()

    const hoverBg = new Graphics()
    hoverBg.beginFill(color)
    hoverBg.roundRect(0, 0, width, height, 10)
    hoverBg.alpha = 0.5
    hoverBg.visible = false

    const buttonText = new Text({
      text: text,
      style: {
        fontSize: 24,
        fill: 0xffffff,
        fontFamily: 'Arial',
        align: 'center',
        fontWeight: 'bold'
      }
    })
    buttonText.anchor.set(0.5)
    buttonText.x = width / 2
    buttonText.y = height / 2

    container.addChild(bg)
    container.addChild(hoverBg)
    container.addChild(buttonText)

    container.x = x - width / 2
    container.y = y - height / 2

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
      this.bg.beginFill(0x1a1a2e)
      this.bg.drawRect(0, 0, this.app.screen.width, this.app.screen.height)
      this.bg.endFill()

      this.bg.beginFill(0x16213e)
      this.bg.roundRect(
        this.app.screen.width / 2 - 400,
        100,
        800,
        this.app.screen.height - 200,
        20
      )
      this.bg.fill()
    }

    if (this.titleText) {
      this.titleText.x = this.app.screen.width / 2
      this.titleText.y = 150
    }

    if (this.playerInfoText) {
      this.playerInfoText.x = this.app.screen.width / 2
      this.playerInfoText.y = 200
    }
  }
}
