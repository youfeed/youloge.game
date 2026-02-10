# 游戏素材规范

## 目录结构

```
src/
├── config/              # 配置文件
│   ├── mapConfig.json          # 地图配置
│   └── tilemapConfig.json      # 瓦片地图配置
├── gfx/                 # 图形资源
│   ├── Overworld.json          # 精灵图集 JSON
│   └── Overworld.png          # 精灵图集 PNG
└── images/              # 其他图片资源
```

---

## 瓦片地图素材 (Overworld)

### 规格要求

- **单个瓦片大小**: 16x16 像素
- **精灵图集**: 使用 TexturePacker 或类似工具打包
- **格式**: PNG (推荐)
- **颜色**: 32位 RGBA,支持透明通道

### 瓦片类型

#### 1. 地面 (Ground)

- **ground_0**: 基础地面 (0,0)
- **ground_1**: 变种地面1 (16,0)
- **ground_2**: 变种地面2 (32,0)
- **ground_3**: 变种地面3 (48,0)

**建议**: 使用不同色调的草地、泥土等,增加地图多样性

#### 2. 墙壁/障碍 (Wall)

- **wall_0**: 基础墙壁 (0,16)
- **wall_1**: 变种墙壁1 (16,16)
- **wall_2**: 变种墙壁2 (32,16)
- **wall_3**: 变种墙壁3 (48,16)

**建议**: 石墙、砖墙、木墙等

#### 3. 水域 (Water)

- **water_0**: 水面1 (0,32)
- **water_1**: 水面2 (16,32)
- **water_2**: 水面3 (32,32)
- **water_3**: 水面4 (48,32)

**建议**: 不同深度的水域,或有波纹效果

#### 4. 自然障碍 (Obstacle)

- **tree**: 树木 (0,48)
- **rock**: 岩石 (16,48)

**建议**: 立体感强,遮挡效果好的素材

#### 5. 建筑 (Building)

- **house**: 房屋 (32,48)
- **castle**: 城堡 (48,48)

**建议**: 精致的像素艺术风格

---

## 玩家角色素材

### 规格要求

- **尺寸**: 16x16 像素
- **风格**: 像素艺术 (Pixel Art)
- **方向**: 上、下、左、右(可复用)

### 动画帧

#### 待机动画 (Idle)
- **player_idle_0**: 待机帧1 (0,64)
- **player_idle_1**: 待机帧2 (16,64)

**建议**: 轻微的呼吸或眨眼效果

#### 行走动画 (Walk)
- **player_walk_0**: 走路帧1 (32,64)
- **player_walk_1**: 走路帧2 (48,64)
- **player_walk_2**: 走路帧3 (64,64)

**建议**: 腿部摆动,自然流畅

---

## 物品素材

### 金币 (Coin)
- **coin_0**: 金币帧1 (0,80)
- **coin_1**: 金币帧2 (16,80)

### 宝箱 (Chest)
- **chest_closed**: 关闭的宝箱 (32,80)
- **chest_open**: 打开的宝箱 (48,80)

---

## 精灵图集 JSON 格式

```json
{
  "frames": {
    "帧名称": {
      "frame": { "x": 0, "y": 0, "w": 16, "h": 16 },
      "rotated": false,
      "trimmed": false,
      "spriteSourceSize": { "x": 0, "y": 0, "w": 16, "h": 16 },
      "sourceSize": { "w": 16, "h": 16 }
    }
  },
  "meta": {
    "app": "TexturePacker",
    "version": "1.0",
    "image": "Overworld.png",
    "format": "RGBA8888",
    "size": { "w": 256, "h": 256 },
    "scale": "1"
  },
  "animations": {
    "player_idle": ["player_idle_0", "player_idle_1"],
    "player_walk": ["player_walk_0", "player_walk_1", "player_walk_2"],
    "coin": ["coin_0", "coin_1"]
  }
}
```

---

## 资源查找网站

### 免费像素艺术素材

1. **OpenGameArt.org**
   - https://opengameart.org/
   - 搜索: "16x16 tileset", "pixel art character", "rpg tileset"
   - 许可: 多数为 CC0 或 CC-BY,需查看具体许可

2. **Kenney.nl**
   - https://www.kenney.nl/assets
   - 高质量免费素材,适合2D游戏
   - 许可: CC0 (完全免费)

3. **Game-icons.net**
   - https://game-icons.net/
   - 图标风格素材
   - 许可: CC BY 3.0

4. **Itch.io** (免费部分)
   - https://itch.io/game-assets/free
   - 搜索: "pixel art", "tileset", "character"
   - 许可: 各不相同,需查看

5. **Pixel Joint**
   - https://pixeljoint.com/
   - 像素艺术社区
   - 有时会有免费素材

### 推荐关键词搜索

- `16x16 rpg tileset`
- `pixel art top-down`
- `overworld tiles`
- `character spritesheet`
- `game assets free`
- `CC0 pixel art`

### 搜索技巧

1. 按尺寸搜索: `16x16`, `32x32`
2. 按类型搜索: `tileset`, `character`, `prop`, `ui`
3. 按许可搜索: `CC0`, `public domain`, `MIT`
4. 按风格搜索: `retro`, `pixel art`, `8-bit`, `16-bit`

---

## 素材推荐

### 推荐 Tileset

1. **Kenney's Tiny RPG**
   - 16x16 尺寸
   - 包含地形、角色、物品
   - 完全免费 (CC0)

2. **OpenGameArt - Top-Down RPG Tileset**
   - 多种选择
   - 需检查许可

3. **Reiner's Tilesets**
   - 专业质量
   - 部分免费

### 推荐角色

1. **Kenney's Game Assets - Characters**
   - 多种角色类型
   - 完全免费

2. **GameMaker Studio Assets** (部分免费)

---

## 工具推荐

### TexturePacker (精灵图集打包)
- https://www.codeandweb.com/texturepacker
- 可视化工具,导出 JSON 格式
- 有免费版本

### Aseprite (像素艺术编辑)
- https://www.aseprite.org/
- 专业的像素艺术编辑器
- 可导出精灵表

### Piskel (在线像素编辑器)
- https://www.piskelapp.com/
- 免费在线工具

### Leshy SpriteMaker
- 在线精灵生成器
- https://www.leshygamebuilder.com/sprite-maker

---

## 注意事项

1. **许可**: 使用前务必检查素材的许可证
2. **尺寸**: 确保瓦片是 16x16 像素
3. **格式**: 优先使用 PNG 格式
4. **一致性**: 所有素材风格保持一致
5. **透明**: 确保背景透明正确
6. **命名**: 按照规范命名,如 `ground_0`, `wall_1`

---

## 配置文件更新

添加新素材后,需更新 `tilemapConfig.json`:

```json
{
  "tileTypes": {
    "新ID": {
      "texture": "帧名称",
      "walkable": true/false,
      "type": "ground/wall/water/obstacle/building"
    }
  }
}
```
