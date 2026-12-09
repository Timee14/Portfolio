import Phaser from 'phaser';
import type { CollectibleKind } from '../types';

const TEXTURE_MAP: Record<CollectibleKind, string> = {
  token: 'spider_token',
  core: 'tech_core',
  pizza: 'pizza_slice',
};

/**
 * CollectibleItem adapted directly from Mario's Coin.js:
 * Hovering sine tween + pop-up collect() fade animation.
 * Supports Spider Token (100 pts), Tech Core (250 pts), and Pizza (500 pts).
 */
export class CollectibleItem extends Phaser.Physics.Arcade.Sprite {
  readonly kind: CollectibleKind;
  isCollected = false;

  private readonly hoverTween: Phaser.Tweens.Tween;

  constructor(scene: Phaser.Scene, x: number, y: number, kind: CollectibleKind) {
    super(scene, x, y, TEXTURE_MAP[kind]);
    this.kind = kind;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setImmovable(true);
    this.setSize(18, 18);
    this.setDepth(14);

    this.hoverTween = scene.tweens.add({
      targets: this,
      y: y - 5,
      duration: 680,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  collect(): void {
    if (this.isCollected) return;

    this.isCollected = true;
    this.hoverTween.stop();
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.enable = false;

    this.scene.tweens.add({
      targets: this,
      y: this.y - 22,
      alpha: 0,
      scaleX: 1.35,
      scaleY: 1.35,
      duration: 240,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        if (this.scene) this.destroy();
      },
    });
  }

  override destroy(fromScene?: boolean): void {
    this.hoverTween.stop();
    super.destroy(fromScene);
  }
}
