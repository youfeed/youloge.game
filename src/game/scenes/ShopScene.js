/**
 * 商城场景
 * 提供角色皮肤、道具等购买功能
 */
import { Container, Graphics, Text } from 'pixi.js'
import { BaseScene } from './BaseScene.js'

export class ShopScene extends BaseScene {
  setup() {
    this.bg = null
    this.titleText = null
    this.currencyText = null
    this.productCards = []
    this.products = [
      { id: 1, name: '勇者皮肤', price: 500, type: 'skin', color: 0x4CAF50, owned: false },
      { id: 2, name: '法师皮肤', price: 800, type: 'skin', color: 0x2196F3, owned: false },
      { id: 3, name: '战士皮肤', price: 600, type: 'skin', color: 0xFF9800, owned: false },
      { id: 4, name: '生命药水', price: 100, type: 'item', color: 0xE91E63, owned: false },
      { id: 5, name: '魔法药水', price: 150, type: 'item', color: 0x9C27B0, owned: false },
      { id: 6, name: '新手礼包', price: 200, type: 'pack', color: 0x00BCD4, owned: false }
    ]
  }

  async create() {
    this.createBackground()
    this.createTitle()
    this.createCurrencyDisplay()
    this.createProductGrid()
    this.createBackButton()
  }

  createBackground() {
    this.bg = new Graphics()
    this.bg.beginFill(0x1a1a2e)
    this.bg.drawRect(0, 0, this.app.screen.width, this.app.screen.height)
    this.bg.endFill()

    this.bg.beginFill(0x16213e)
    this.bg.roundRect(
      this.app.screen.width / 2 - 450,
      80,
      900,
      this.app.screen.height - 160,
      20
    )
    this.bg.fill()

    this.addChild(this.bg)
  }

  createTitle() {
    this.titleText = new Text({
      text: '商城',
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
    this.titleText.y = 130

    this.addChild(this.titleText)
  }

  createCurrencyDisplay() {
    this.currencyText = new Text({
      text: '💰 金币: 1000',
      style: {
        fontSize: 24,
        fill: 0xffd700,
        fontFamily: 'Arial',
        align: 'center'
      }
    })

    this.currencyText.anchor.set(0.5)
    this.currencyText.x = this.app.screen.width / 2
    this.currencyText.y = 180

    this.addChild(this.currencyText)
  }

  createProductGrid() {
    const cols = 3
    const cardWidth = 250
    const cardHeight = 180
    const gapX = 20
    const gapY = 20
    const startX = this.app.screen.width / 2 - (cols * cardWidth + (cols - 1) * gapX) / 2 + cardWidth / 2
    const startY = 240

    this.products.forEach((product, index) => {
      const row = Math.floor(index / cols)
      const col = index % cols

      const x = startX + col * (cardWidth + gapX)
      const y = startY + row * (cardHeight + gapY)

      const card = this.createProductCard(product, x, y, cardWidth, cardHeight)
      this.addChild(card)
      this.productCards.push(card)
    })
  }

  createProductCard(product, x, y, width, height) {
    const container = new Container()

    const bg = new Graphics()
    bg.beginFill(0x2a2a4e)
    bg.roundRect(-width / 2, -height / 2, width, height, 10)
    bg.fill()

    const border = new Graphics()
    border.setStrokeStyle({ width: 3, color: product.color })
    border.roundRect(-width / 2, -height / 2, width, height, 10)
    border.stroke()

    const nameText = new Text({
      text: product.name,
      style: {
        fontSize: 22,
        fill: 0xffffff,
        fontFamily: 'Arial',
        align: 'center',
        fontWeight: 'bold'
      }
    })
    nameText.anchor.set(0.5)
    nameText.y = -height / 2 + 40

    const typeText = new Text({
      text: this.getTypeName(product.type),
      style: {
        fontSize: 14,
        fill: 0xaaaaaa,
        fontFamily: 'Arial',
        align: 'center'
      }
    })
    typeText.anchor.set(0.5)
    typeText.y = -height / 2 + 70

    const priceText = new Text({
      text: `💰 ${product.price}`,
      style: {
        fontSize: 20,
        fill: 0xffd700,
        fontFamily: 'Arial',
        align: 'center',
        fontWeight: 'bold'
      }
    })
    priceText.anchor.set(0.5)
    priceText.y = height / 2 - 40

    const button = this.createBuyButton(product.owned, product.price)
    button.y = height / 2 - 80

    container.addChild(bg)
    container.addChild(border)
    container.addChild(nameText)
    container.addChild(typeText)
    container.addChild(priceText)
    container.addChild(button)

    container.x = x
    container.y = y

    return container
  }

  createBuyButton(owned, price) {
    const container = new Container()

    const bg = new Graphics()
    bg.beginFill(owned ? 0x666666 : 0x4CAF50)
    bg.roundRect(-60, -20, 120, 40, 8)
    bg.fill()

    const text = new Text({
      text: owned ? '已拥有' : '购买',
      style: {
        fontSize: 18,
        fill: 0xffffff,
        fontFamily: 'Arial',
        align: 'center',
        fontWeight: 'bold'
      }
    })
    text.anchor.set(0.5)

    container.addChild(bg)
    container.addChild(text)

    if (!owned) {
      container.eventMode = 'static'
      container.cursor = 'pointer'

      container.on('pointerover', () => {
        bg.alpha = 0.8
      })

      container.on('pointerout', () => {
        bg.alpha = 1
      })

      container.on('pointerdown', () => {
        console.log(`购买商品, 价格: ${price}`)
        this.updateCurrency(-price)
      })
    }

    return container
  }

  getTypeName(type) {
    const typeNames = {
      skin: '皮肤',
      item: '道具',
      pack: '礼包'
    }
    return typeNames[type] || type
  }

  updateCurrency(amount) {
    const current = 1000
    const newAmount = current + amount

    if (newAmount < 0) {
      console.log('金币不足!')
      return
    }

    this.currencyText.text = `💰 金币: ${newAmount}`
  }

  createBackButton() {
    const button = this.createButton(
      '返回大厅',
      100,
      this.app.screen.height - 60,
      120,
      50,
      0x607D8B,
      () => {
        console.log('返回大厅')
        this.app.game.switchScene('LobbyScene')
      }
    )

    this.addChild(button)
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
        fontSize: 20,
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
        this.app.screen.width / 2 - 450,
        80,
        900,
        this.app.screen.height - 160,
        20
      )
      this.bg.fill()
    }

    if (this.titleText) {
      this.titleText.x = this.app.screen.width / 2
    }

    if (this.currencyText) {
      this.currencyText.x = this.app.screen.width / 2
    }
  }
}
