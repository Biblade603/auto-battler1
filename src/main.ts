import Phaser from 'phaser';

const CONFIG = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'phaser-root',
  pixelArt: true,
  scene: {
    preload: () => {},
    create: () => {
      // Board: 7 columns x 4 rows of square tiles
      const cols = 7;
      const rows = 4;
      const tileSize = 64; // size in pixels
      const boardWidth = cols * tileSize;
      const boardHeight = rows * tileSize;
      const startX = (CONFIG.width - boardWidth) / 2;
      const startY = 80; // above bench area

      // Draw board background
      const graphics = this.add.graphics();
      graphics.fillStyle(0x222222);
      graphics.fillRect(startX, startY, boardWidth, boardHeight);

      // Draw individual tiles
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const x = startX + c * tileSize;
          const y = startY + r * tileSize;
          graphics.lineStyle(2, 0x555555);
          graphics.strokeRect(x, y, tileSize, tileSize);
          // optional: add a simple colored square inside
          graphics.fillStyle(0x555555, 0.3);
          graphics.fillRect(x + 4, y + 4, tileSize - 8, tileSize - 8);
        }
      }

      // Bench slots: 8 slots below the board
      const benchY = startY + boardHeight + 20;
      const benchHeight = 32;
      const benchWidth = tileSize;
      const benchGap = (CONFIG.width - cols * tileSize) / 9; // spacing

      for (let i = 0; i < 8; i++) {
        const x = benchGap * (i + 1) + tileSize * i; // position slots side by side with gap
        const graphics = this.add.graphics();
        graphics.fillStyle(0x444444);
        graphics.fillRect(x, benchY, benchWidth, benchHeight);
        graphics.lineStyle(2, 0x888888);
        graphics.strokeRect(x, benchY, benchWidth, benchHeight);
      }
    },
    destroy: () => {},
  },
};

new Phaser.Game(CONFIG);
