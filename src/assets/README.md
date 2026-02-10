# 资源目录说明

本目录包含游戏的所有静态资源,符合 Vite 项目规范。

## 目录结构

```
src/
├── config/          # 配置文件
│   ├── mapConfig.json      # 地图配置
│   └── tilemapConfig.json  # 瓦片地图配置
├── gfx/             # 图形资源
│   ├── Overworld.json      # 精灵图集 JSON
│   └── Overworld.png      # 精灵图集 PNG
├── images/          # 图片资源(可选)
└── sounds/          # 音频资源(可选)
```

## 路径引用规则

### 在代码中引用资源

- **配置文件 (JSON)**: 使用 `/config/xxx.json`
- **图片文件**: 使用 `/gfx/xxx.png` 或 `/images/xxx.png`
- **精灵图集 JSON**: 使用 `/gfx/xxx.json`

示例:
```javascript
// 导入配置
import mapConfig from '/config/mapConfig.json'

// 加载精灵图集
const spritesheetData = await Assets.load({
  src: '/gfx/Overworld.json',
  data: { parseAs: 'spritesheet' }
})
```

### 在 HTML 中引用

直接使用 `/` 开头的路径,Vite 会自动处理。

## Vite 资源处理

Vite 会自动将 `src/` 目录下的文件处理为静态资源:
- 小于 4kb 的文件会转为 base64
- 大文件会保留为独立文件并添加 hash
- 路径 `/` 在开发环境指向 `src/`,在生产环境指向 `dist/`

## 注意事项

1. 所有资源路径都以 `/` 开头,直接使用根路径,不要使用相对路径
2. 不要使用 `/src/resources/` 路径,该目录已废弃
3. 图片和 JSON 文件必须成对存在(精灵图集)
4. 新增资源后更新相应的配置文件
