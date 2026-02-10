/**
 * 图块集 JSON 生成器
 * 自动从图块集图片生成 PixiJS 所需的 JSON 配置
 */

const fs = require('fs');
const path = require('path');

class TilesetGenerator {
  constructor(imagePath, tileSize = 16) {
    this.imagePath = imagePath;
    this.tileSize = tileSize;
    this.outputPath = imagePath.replace('.png', '.json');
  }

  /**
   * 生成 JSON 配置
   * @param {Object} options - 生成选项
   * @param {string} options.imageName - 图片文件名
   * @param {number} options.columns - 列数
   * @param {number} options.rows - 行数
   * @param {number} options.startRow - 起始行
   * @param {Object} options.tileNames - 自定义图块名称映射
   */
  generate(options = {}) {
    const {
      imageName = path.basename(this.imagePath),
      columns = 16,
      rows = 16,
      startRow = 0,
      tileNames = {}
    } = options;

    const frames = {};
    const animations = {};

    let frameIndex = 0;

    for (let row = startRow; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const x = col * this.tileSize;
        const y = row * this.tileSize;
        const frameName = tileNames[`${row}-${col}`] || `tile_${frameIndex}`;

        frames[frameName] = {
          frame: {
            x: x,
            y: y,
            w: this.tileSize,
            h: this.tileSize
          },
          rotated: false,
          trimmed: false,
          spriteSourceSize: {
            x: 0,
            y: 0,
            w: this.tileSize,
            h: this.tileSize
          },
          sourceSize: {
            w: this.tileSize,
            h: this.tileSize
          }
        };

        frameIndex++;
      }
    }

    const json = {
      frames: frames,
      meta: {
        app: "TilesetGenerator",
        version: "1.0",
        image: imageName,
        format: "RGBA8888",
        size: {
          w: columns * this.tileSize,
          h: rows * this.tileSize
        },
        scale: "1"
      },
      animations: animations
    };

    return json;
  }

  /**
   * 保存 JSON 文件
   * @param {Object} json - JSON 对象
   */
  save(json) {
    fs.writeFileSync(this.outputPath, JSON.stringify(json, null, 2));
    console.log(`✓ JSON 配置已保存: ${this.outputPath}`);
  }

  /**
   * 批量生成预定义的图块集配置
   */
  static generatePresets() {
    // Overworld 图块集配置
    const overworldGenerator = new TilesetGenerator(
      './src/resources/gfx/Overworld.png',
      16
    );

    const overworldJson = overworldGenerator.generate({
      imageName: 'Overworld.png',
      columns: 16,
      rows: 16,
      tileNames: {
        '0-0': 'ground_0',
        '0-1': 'ground_1',
        '0-2': 'ground_2',
        '0-3': 'ground_3',
        '1-0': 'wall_0',
        '1-1': 'wall_1',
        '1-2': 'wall_2',
        '1-3': 'wall_3',
        '2-0': 'water_0',
        '2-1': 'water_1',
        '2-2': 'water_2',
        '2-3': 'water_3',
        '3-0': 'tree',
        '3-1': 'rock',
        '3-2': 'house',
        '3-3': 'castle',
        '4-0': 'player_idle_0',
        '4-1': 'player_idle_1',
        '4-2': 'player_walk_0',
        '4-3': 'player_walk_1',
        '4-4': 'player_walk_2',
        '5-0': 'coin_0',
        '5-1': 'coin_1',
        '5-2': 'chest_closed',
        '5-3': 'chest_open'
      }
    });

    // 添加动画定义
    overworldJson.animations = {
      'player_idle': ['player_idle_0', 'player_idle_1'],
      'player_walk': ['player_walk_0', 'player_walk_1', 'player_walk_2'],
      'coin': ['coin_0', 'coin_1']
    };

    overworldGenerator.save(overworldJson);
  }
}

// 运行
console.log('正在生成图块集 JSON 配置...\n');
TilesetGenerator.generatePresets();
console.log('\n完成!');
