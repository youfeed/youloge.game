/**
 * 游戏开场场景
 */
import { Text, Container, Graphics } from 'pixi.js'
import { BaseScene } from './BaseScene.js'

export class IntroScene extends BaseScene {
  setup() {
    this.titleText = null
    this.startButton = null
    this.bg = null
  }

  create() {
    this.createBackground()
    this.createTitle()
    this.createStartButton()
  }

  createBackground() {
    this.bg = new Container()

    const gradient = new Graphics()
    gradient.rect(0, 0, this.app.screen.width, this.app.screen.height)
    gradient.fill(0x1a1a2e)

    this.bg.addChild(gradient)
    this.addChild(this.bg)
  }

  createTitle() {
    this.titleText = new Text({
      text: 'Youloge Game',
      style: {
        fontSize: 72,
        fill: 0xffffff,
        fontFamily: 'Arial',
        align: 'center',
        fontWeight: 'bold',
        dropShadow: true,
        dropShadowColor: 0x4CAF50,
        dropShadowBlur: 20,
        dropShadowDistance: 5
      }
    })

    this.titleText.anchor.set(0.5)
    this.titleText.x = this.app.screen.width / 2
    this.titleText.y = this.app.screen.height / 2 - 50

    this.addChild(this.titleText)
  }

  createStartButton() {
    const container = new Container()

    const bg = new Graphics()
    bg.roundRect(0, 0, 200, 60, 10)
    bg.fill(0x4CAF50)

    const hoverBg = new Graphics()
    hoverBg.roundRect(0, 0, 200, 60, 10)
    hoverBg.fill({ color: 0x4CAF50, alpha: 0.5 })
    hoverBg.visible = false

    const buttonText = new Text({
      text: '开始游戏',
      style: {
        fontSize: 28,
        fill: 0xffffff,
        fontFamily: 'Arial',
        align: 'center',
        fontWeight: 'bold'
      }
    })
    buttonText.anchor.set(0.5)
    buttonText.x = 100
    buttonText.y = 30

    container.addChild(bg)
    container.addChild(hoverBg)
    container.addChild(buttonText)

    container.x = this.app.screen.width / 2 - 100
    container.y = this.app.screen.height / 2 + 50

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

    container.on('pointerdown', () => {
      console.log('进入游戏大厅')
      this.app.game.switchScene('LobbyScene')
    })

    this.startButton = container
    this.addChild(container)
  }

  onResize() {
    if (this.bg) {
      const gradient = this.bg.getChildAt(0)
      gradient.clear()
      gradient.rect(0, 0, this.app.screen.width, this.app.screen.height)
      gradient.fill(0x1a1a2e)
    }

    if (this.titleText) {
      this.titleText.x = this.app.screen.width / 2
      this.titleText.y = this.app.screen.height / 2 - 50
    }

    if (this.startButton) {
      this.startButton.x = this.app.screen.width / 2 - 100
      this.startButton.y = this.app.screen.height / 2 + 50
    }
  }
}
