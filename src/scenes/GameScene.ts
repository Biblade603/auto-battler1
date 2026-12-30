import Phaser from 'phaser';
import { mage, fighter } from '../characters';
import { physicalDamageReduction } from '../notions';

interface CharacterView {
  name: string;
  color: number;
  attack: number; // physical attack value
  armorReduction: number;
  health: number; // current health
  rect: Phaser.GameObjects.Graphics | null;
  text: Phaser.GameObjects.Text | null;
}

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    const width = this.game.config.width as number;
    const height = this.game.config.height as number;
    const cols = 7;
    const rowsPerHalf = 2;
    const tileSize = Math.floor(width / cols);
    const boardWidth = tileSize * cols;
    const boardHeight = tileSize * rowsPerHalf;
    const startX = (width - boardWidth) / 2;
    const startY = 80;

    // board drawing helper
    const drawBoardHalf = (topY: number) => {
      const g = this.add.graphics();
      g.lineStyle(2, 0x555555);
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rowsPerHalf; r++) {
          const x = startX + c * tileSize;
          const y = topY + r * tileSize;
          g.strokeRect(x, y, tileSize, tileSize);
        }
      }
    };

    // top half of the board (enemy side)
    drawBoardHalf(startY);

    // deploy rows: 6 slots each for player and enemy
    const deploySlots = 6;
    const deploySize = Math.floor(tileSize * 0.8);
    const deployGap = (width - deploySize * deploySlots) / (deploySlots + 1);
    const deployRowX = (i: number) => deployGap * (i + 1) + deploySize * i;

    // enemy deploy row (top, above the board)
    const enemyRowY = startY - deploySize - 20;
    for (let i = 0; i < deploySlots; i++) {
      const x = deployRowX(i);
      const g = this.add.graphics();
      g.fillStyle(0x552222);
      g.fillRect(x, enemyRowY, deploySize, deploySize);
      g.lineStyle(2, 0xcc4444);
      g.strokeRect(x, enemyRowY, deploySize, deploySize);
    }

    // bench slots: 8 slots, 2 rows of 4, at the bottom of the screen
    const benchSlots = 8;
    const slotRows = 2;
    const slotCols = 4;
    const slotWidth = tileSize;
    const slotHeight = tileSize;
    const gapX = (width - slotWidth * slotCols) / (slotCols + 1);
    const gapY = 20;
    const bottomMargin = 80;
    const benchStartY = height - (slotRows * slotHeight + gapY + bottomMargin);

    const benchPositions: { x: number; y: number }[] = [];
    for (let i = 0; i < benchSlots; i++) {
      const col = i % slotCols;
      const row = Math.floor(i / slotCols);
      const x = gapX * (col + 1) + slotWidth * col;
      const y = benchStartY + row * (slotHeight + gapY);
      benchPositions.push({ x, y });
      const g = this.add.graphics();
      g.fillStyle(0x444444);
      g.fillRect(x, y, slotWidth, slotHeight);
      g.lineStyle(2, 0x888888);
      g.strokeRect(x, y, slotWidth, slotHeight);
    }

    // ---- bottom UI placeholders ----
    // Shop icon placeholder (bottom-left)
    const shopIcon = this.add.graphics();
    shopIcon.fillStyle(0x333333);
    shopIcon.fillRect(10, height - 70, 44, 44);
    shopIcon.lineStyle(2, 0x888888);
    shopIcon.strokeRect(10, height - 70, 44, 44);
    this.add
      .text(32, height - 48, 'SHOP', { font: '12px Arial', color: '#ffffff' })
      .setOrigin(0.5);

    // Sell icon placeholder (bottom-right)
    const sellIcon = this.add.graphics();
    sellIcon.fillStyle(0x333333);
    sellIcon.fillRect(width - 54, height - 70, 44, 44);
    sellIcon.lineStyle(2, 0x888888);
    sellIcon.strokeRect(width - 54, height - 70, 44, 44);
    this.add
      .text(width - 32, height - 48, 'SELL', { font: '12px Arial', color: '#ffffff' })
      .setOrigin(0.5);

    // XP bar placeholder (large line at the bottom; XP logic will be added later)
    const xpBarBg = this.add.graphics();
    xpBarBg.fillStyle(0x222222);
    xpBarBg.fillRect(10, height - 18, width - 20, 10);
    xpBarBg.lineStyle(1, 0x666666);
    xpBarBg.strokeRect(10, height - 18, width - 20, 10);

    // filled portion (starts empty; will grow with XP later)
    const xpBarFill = this.add.graphics();
    xpBarFill.fillStyle(0x44aaff);
    xpBarFill.fillRect(10, height - 18, 0, 10);

    // player deploy row (above the bench)
    const playerRowY = benchStartY - deploySize - 20;
    for (let i = 0; i < deploySlots; i++) {
      const x = deployRowX(i);
      const g = this.add.graphics();
      g.fillStyle(0x225522);
      g.fillRect(x, playerRowY, deploySize, deploySize);
      g.lineStyle(2, 0x44cc44);
      g.strokeRect(x, playerRowY, deploySize, deploySize);
    }

    // bottom half of the board (player side), symmetric to the top half
    // top half starts 20px below the enemy row, bottom half ends 20px above the player row
    const bottomHalfY = playerRowY - 20 - boardHeight;
    drawBoardHalf(bottomHalfY);

    // ===== FIGHTING SCENE =====
    // The entire battlefield area, from the top half of the board through the
    // empty space in the middle to the bottom half, is where the actual
    // character fighting animations are going to happen. The empty middle
    // space is the main arena floor, but the whole map is one fight scene.
    const fightSceneTop = startY;
    const fightSceneBottom = bottomHalfY + boardHeight;
    const fightSceneBg = this.add.graphics();
    fightSceneBg.fillStyle(0x101010, 0.7);
    fightSceneBg.fillRect(startX, fightSceneTop, boardWidth, fightSceneBottom - fightSceneTop);
    fightSceneBg.setDepth(-1);

    const fightSceneLabel = this.add.text(
      width / 2,
      (fightSceneTop + fightSceneBottom) / 2,
      'FIGHT SCENE',
      { font: '16px Arial', color: '#444444' }
    );
    fightSceneLabel.originX = 0.5;
    fightSceneLabel.originY = 0.5;

    // ---- character UI ----
    // mage uses bench slot 0, fighter uses bench slot 1
    const chars: CharacterView[] = [
      {
        name: mage.name,
        color: 0xaa00ff,
        attack: mage.attack.base,
        armorReduction: mage.armor.reduction,
        health: mage.health.base,
        rect: null,
        text: null,
      },
      {
        name: fighter.name,
        color: 0x0099ff,
        attack: fighter.attack.base,
        armorReduction: fighter.armor.reduction,
        health: fighter.health.base,
        rect: null,
        text: null,
      },
    ];

    chars.forEach((c, idx) => {
      const pos = benchPositions[idx];
      const centerX = pos.x + slotWidth / 2;
      const centerY = pos.y + slotHeight / 2;

      // draw a 40x40 square for the character
      const g = this.add.graphics();
      g.fillStyle(c.color);
      g.fillRect(centerX - 20, centerY - 20, 40, 40);
      g.lineStyle(2, 0xffffff);
      g.strokeRect(centerX - 20, centerY - 20, 40, 40);
      g.setInteractive(new Phaser.Geom.Rectangle(centerX - 20, centerY - 20, 40, 40), Phaser.Geom.Rectangle.Contains);
      g.on('pointerdown', () => this.onCharacterClick(c, chars));
      c.rect = g;

      // text showing name and current health
      const style: Phaser.Types.GameObjects.Text.TextStyle = {
        font: '14px Arial',
        color: '#ffffff',
        align: 'center',
      };
      const txt = this.add.text(centerX, centerY - 35, `${c.name}\nHP: ${c.health}`, style);
      txt.originX = 0.5;
      txt.originY = 0.5;
      c.text = txt;
    });

    // simple combat log at top center
    const logStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      font: '14px Arial',
      color: '#ffdddd',
    };
    this.logText = this.add.text(width / 2, 20, '', logStyle);
    this.logText.originX = 0.5;
    this.logText.originY = 0.5;
  }

  private logText!: Phaser.GameObjects.Text;

  private onCharacterClick(attacker: CharacterView, chars: CharacterView[]) {
    // find defender (the other character)
    const defender = chars.find((c) => c !== attacker)!;
    // compute damage dealt: attacker's physical attack
    const damage = attacker.attack;
    // apply defender's armor reduction
    const reducedDamage = physicalDamageReduction(damage, { reduction: defender.armorReduction });
    // reduce defender health
    defender.health = Math.max(0, defender.health - reducedDamage);
    // update defender text
    defender.text?.setText(`${defender.name}\nHP: ${defender.health}`);
    // update log
    this.logText.setText(
      `${attacker.name} attacks ${defender.name} for ${reducedDamage.toFixed(1)} damage! ${defender.name} HP: ${defender.health}`
    );
  }
}