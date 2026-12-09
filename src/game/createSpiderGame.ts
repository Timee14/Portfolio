import Phaser from 'phaser';
import { SpiderBootScene } from './scenes/SpiderBootScene';
import { SpiderLevelScene } from './scenes/SpiderLevelScene';
import { GAME_HEIGHT, GAME_WIDTH, GRAVITY_Y } from './types';

/**
 * Phaser 3 game configuration adapted from Mario's config.js.
 */
export function createSpiderGame(parent: HTMLElement): Phaser.Game {
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    parent,
    backgroundColor: '#0B0A10',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: GRAVITY_Y },
        debug: false,
      },
    },
    scene: [SpiderBootScene, SpiderLevelScene],
  };

  return new Phaser.Game(config);
}
