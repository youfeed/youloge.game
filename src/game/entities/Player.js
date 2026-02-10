/**
 * 玩家实体
 */
import { Sprite, Graphics, AnimatedSprite, Assets } from 'pixi.js'
import { BaseEntity } from './BaseEntity.js'

export class Player extends BaseEntity {
  constructor(config = {}) {
    super(config)
    console.log('Player 构造完成, x:', this.x, 'y:', this.y, 'config:', config)
  }

  setup() {
    // 先保存当前的 x 和 y(如果已设置)
    const currentX = this.x
    const currentY = this.y

    super.setup()

    // 如果 super.setup() 将 x/y 设置为 NaN,恢复之前的值
    if (isNaN(this.x) && !isNaN(currentX)) {
      this.x = currentX
    }
    if (isNaN(this.y) && !isNaN(currentY)) {
      this.y = currentY
    }

    // 防御性编程:确保坐标始终有效
    if (isNaN(this.x)) {
      this.x = this.config.x || 0
    }
    if (isNaN(this.y)) {
      this.y = this.config.y || 0
    }

    this.speed = this.config.speed || 5
    this.health = this.config.health || 100
    this.maxHealth = this.health
    this.direction = 'down' // up, down, left, right
    this.state = 'idle' // idle, walk, run

    // 防御性编程:确保数值属性有效
    if (isNaN(this.speed)) {
      console.error('Player.speed 为 NaN,重置为 5')
      this.speed = 5
    }
    if (isNaN(this.health)) {
      console.error('Player.health 为 NaN,重置为 100')
      this.health = 100
    }
    if (isNaN(this.maxHealth)) {
      console.error('Player.maxHealth 为 NaN,重置为 100')
      this.maxHealth = 100
    }

    // 创建玩家精灵
    this.createPlayerSprite()

    console.log('Player setup 完成, x:', this.x, 'y:', this.y, 'config:', this.config)
  }

  /**
   * 创建玩家精灵
   */
  createPlayerSprite() {
    // 创建默认精灵(使用 Graphics 作为后备)
    this.createDefaultSprite()
  }

  /**
   * 创建默认精灵
   */
  createDefaultSprite() {
    // 创建圆形头部
    const head = new Graphics()
    head.circle(0, -12, 8)
    head.fill(0xffcc99)
    head.x = 0
    head.y = -12

    // 创建身体
    const body = new Graphics()
    body.roundRect(-8, -8, 16, 20, 4)
    body.fill(0x4a90d9)
    body.x = 0
    body.y = 0

    // 创建手臂
    const leftArm = new Graphics()
    leftArm.roundRect(-14, 2, 6, 14, 2)
    leftArm.fill(0xffcc99)
    leftArm.x = -6
    leftArm.y = 2

    const rightArm = new Graphics()
    rightArm.roundRect(8, 2, 6, 14, 2)
    rightArm.fill(0xffcc99)
    rightArm.x = 6
    rightArm.y = 2

    // 创建脚
    const leftFoot = new Graphics()
    leftFoot.roundRect(-8, 20, 6, 8, 2)
    leftFoot.fill(0x333333)
    leftFoot.x = -4
    leftFoot.y = 20

    const rightFoot = new Graphics()
    rightFoot.roundRect(2, 20, 6, 8, 2)
    rightFoot.fill(0x333333)
    rightFoot.x = 4
    rightFoot.y = 20

    this.head = head
    this.body = body
    this.leftArm = leftArm
    this.rightArm = rightArm
    this.leftFoot = leftFoot
    this.rightFoot = rightFoot

    this.addChild(head, body, leftArm, rightArm, leftFoot, rightFoot)

    console.log('默认精灵创建完成,子元素数量:', this.children.length)
  }

  /**
   * 设置动画纹理
   * @param {Object} textures - 动画纹理对象
   */
  async setAnimationTextures(textures) {
    if (textures && textures.idle && textures.walk) {
      try {
        // 移除旧的 Graphics 精灵
        if (this.head) {
          this.removeChild(this.head)
        }
        if (this.body) {
          this.removeChild(this.body)
        }
        if (this.leftArm) {
          this.removeChild(this.leftArm)
        }
        if (this.rightArm) {
          this.removeChild(this.rightArm)
        }
        if (this.leftFoot) {
          this.removeChild(this.leftFoot)
        }
        if (this.rightFoot) {
          this.removeChild(this.rightFoot)
        }

        // 创建 AnimatedSprite
        this.animatedSprite = new AnimatedSprite(textures.walk)
        this.animatedSprite.anchor.set(0.5)
        this.animatedSprite.animationSpeed = 0.1
        this.animatedSprite.play()
        this.animatedSprite.x = 0
        this.animatedSprite.y = 0

        this.addChild(this.animatedSprite)

        // 保存纹理引用
        this.textures = textures
      } catch (error) {
        console.error('设置动画纹理失败:', error)
        this.createDefaultSprite()
      }
    }
  }

  /**
   * 更新玩家朝向
   * @param {string} direction - 方向
   */
  setDirection(direction) {
    if (this.direction !== direction) {
      this.direction = direction
      this.updateSpriteDirection()
    }
  }

  /**
   * 更新精灵朝向
   */
  updateSpriteDirection() {
    if (this.animatedSprite) {
      // 根据方向翻转精灵
      switch (this.direction) {
        case 'left':
          this.animatedSprite.scale.x = -1
          break
        case 'right':
          this.animatedSprite.scale.x = 1
          break
        case 'up':
          this.animatedSprite.scale.x = 1
          break
        case 'down':
          this.animatedSprite.scale.x = 1
          break
      }
    } else {
      // 使用默认 Graphics 精灵
      switch (this.direction) {
        case 'left':
          this.head.scale.x = -1
          break
        case 'right':
          this.head.scale.x = 1
          break
        case 'up':
          this.head.scale.x = 1
          break
        case 'down':
          this.head.scale.x = 1
          break
      }
    }
  }

  /**
   * 玩家移动
   * @param {number} directionX - X方向 (-1, 0, 1)
   * @param {number} directionY - Y方向 (-1, 0, 1)
   */
  move(directionX, directionY) {
    this.velocity.x = directionX * this.speed
    this.velocity.y = directionY * this.speed

    // 更新朝向
    if (directionX > 0) this.setDirection('right')
    else if (directionX < 0) this.setDirection('left')
    else if (directionY > 0) this.setDirection('down')
    else if (directionY < 0) this.setDirection('up')

    // 更新状态
    const newState = (directionX !== 0 || directionY !== 0) ? 'walk' : 'idle'

    if (this.state !== newState && this.animatedSprite) {
      this.state = newState
      this.updateAnimation()
    }
  }

  /**
   * 更新动画
   */
  updateAnimation() {
    if (this.animatedSprite && this.textures) {
      const frames = this.state === 'idle' ? this.textures.idle : this.textures.walk
      this.animatedSprite.textures = frames
      this.animatedSprite.gotoAndPlay(0)
    }
  }

  /**
   * 每帧更新
   * @param {number} delta - 时间增量
   */
  update(delta) {
    super.update(delta)

    if (this.animatedSprite) {
      // AnimatedSprite 会自动更新
    } else {
      // 走路动画 (使用默认 Graphics 精灵)
      // 检查每个肢体是否存在且未被销毁
      if (this.state === 'walk') {
        const time = Date.now() / 150
        if (this.leftFoot && !this.leftFoot.destroyed) this.leftFoot.y = 20 + Math.sin(time) * 3
        if (this.rightFoot && !this.rightFoot.destroyed) this.rightFoot.y = 20 + Math.cos(time) * 3
        if (this.leftArm && !this.leftArm.destroyed) this.leftArm.rotation = Math.sin(time) * 0.3
        if (this.rightArm && !this.rightArm.destroyed) this.rightArm.rotation = Math.cos(time) * 0.3
      } else {
        if (this.leftFoot && !this.leftFoot.destroyed) this.leftFoot.y = 20
        if (this.rightFoot && !this.rightFoot.destroyed) this.rightFoot.y = 20
        if (this.leftArm && !this.leftArm.destroyed) this.leftArm.rotation = 0
        if (this.rightArm && !this.rightArm.destroyed) this.rightArm.rotation = 0
      }
    }
  }

  /**
   * 受到伤害
   * @param {number} damage - 伤害值
   */
  takeDamage(damage) {
    this.health -= damage
    if (this.health <= 0) {
      this.health = 0
      this.onDeath()
    }
  }

  /**
   * 治愈
   * @param {number} amount - 治疗量
   */
  heal(amount) {
    this.health = Math.min(this.health + amount, this.maxHealth)
  }

  /**
   * 死亡事件
   */
  onDeath() {
    this.setActive(false)
    if (this.animatedSprite) {
      this.animatedSprite.stop()
    }
  }

  /**
   * 重置玩家状态
   */
  reset() {
    this.health = this.maxHealth
    this.stop()
    this.setActive(true)
    this.state = 'idle'
    this.x = this.config.x || 0
    this.y = this.config.y || 0
    if (this.animatedSprite) {
      this.animatedSprite.play()
    }
  }
}
