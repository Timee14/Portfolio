import Phaser from 'phaser';

/**
 * Fast Spider-Web projectile fired with F / Touch Shoot button.
 */
export class WebProjectile extends Phaser.Physics.Arcade.Sprite {
  private readonly spawnX: number;
  private readonly maxTravelPx = 420;

  constructor(scene: Phaser.Scene, x: number, y: number, direction: 1 | -1) {
    super(scene, x, y, 'web_shot');
    this.spawnX = x;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setVelocityX(direction * 540);
    this.setFlipX(direction < 0);
    this.setDepth(18);
  }

  updateProjectile(): void {
    if (Math.abs(this.x - this.spawnX) > this.maxTravelPx) {
      this.destroy();
    }
  }
}
