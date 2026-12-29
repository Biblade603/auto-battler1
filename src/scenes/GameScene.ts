import Phaser from 'phaser';

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    const width = this.game.config.width as number;
    const cols = 7;
    const rows = 4;
    const tileSize = Math.floor(width / cols); // square tiles fitting width
    const boardWidth = tileSize * cols;
    const boardHeight = tileSize * rows;
    const startX = (width - boardWidth) / 2;
    const startY = 80;

    // board background
    const graphics = this.add.graphics();
    graphics.fillStyle(0x222222);
    graphics.fillRect(startX, startY, boardWidth, boardHeight);

    // draw individual tiles
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const x = startX + c * tileSize;
        const y = startY + r * tileSize;
        graphics.lineStyle(2, 0x555555);
        graphics.strokeRect(x, y, tileSize, tileSize);
        // optional coloured inner square
        graphics.fillStyle(0x555555, 0.3);
        graphics.fillRect(x + 4, y + 4, tileSize - 8, tileSize - 8);
      }
    }

    // bench slots: 8 slots, 2 rows of 4, square with tileSize
    const benchSlots = 8;
    const slotRows = 2;
    const slotCols = 4;
    const slotWidth = tileSize;
    const slotHeight = tileSize;
    const gapX = (width - tileSize * slotCols) / (slotCols + 1);
    const gapY = 20; // space between rows

    const benchStartY = startY + boardHeight + 20;

    for (let i = 0; i < benchSlots; i++) {
      const col = i % slotCols;
      const row = Math.floor(i / slotCols);
      const x = gapX * (col + 1) + tileSize * col;
      const y = benchStartY + row * (slotHeight + gapY);
      const graphics = this.add.graphics();
      graphics.fillStyle(0x444444);
      graphics.fillRect(x, y, slotWidth, slotHeight);
      graphics.lineStyle(2, 0x888888);
      graphics.strokeRect(x, y, slotWidth, slotHeight);
    }
  }
}
