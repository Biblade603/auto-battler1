import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene';

const CONFIG = {
  type: Phaser.AUTO,
  width: 480,
  height: 854,
  parent: 'phaser-root',
  pixelArt: false,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scenes: [GameScene],
};

new Phaser.Game(CONFIG);
