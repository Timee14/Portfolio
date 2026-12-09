import Phaser from 'phaser';

/**
 * Robotic Enemy adapted directly from Mario's Enemy.js:
 * Patrols rooftops, reverses at walls and building gaps (via hasGroundAt),
 * and can be stomped from above or webbed by a web projectile.
 */
export class RobotEnemy extends Phaser.Physics.Arcade.Sprite {
  speed: number;
  direction: 1 | -1 = -1;
  isDead = false;

  private readonly groundCheck: (worldX: number, worldY: number) => boolean;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    speed = 72,
    groundCheck: (worldX: number, worldY: number) => boolean,
  ) {
    super(scene, x, y, 'robot_enemy');
    this.speed = speed;
    this.groundCheck = groundCheck;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(false);
    this.setSize(22, 24);
    this.setOffset(3, 4);
    this.setDepth(15);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(this.direction * this.speed);
  }

  updateEnemy(): void {
    if (this.isDead) return;

    if (this.y > 600) {
      this.destroy();
      return;
    }

    const body = this.body as Phaser.Physics.Arcade.Body;

    if (body.blocked.left || body.touching.left) {
      this.setDirection(1);
    } else if (body.blocked.right || body.touching.right) {
      this.setDirection(-1);
    }

    if (body.blocked.down || body.touching.down) {
      const probeX = this.x + (this.direction > 0 ? 15 : -15);
      const probeY = this.y + 20;
      if (!this.groundCheck(probeX, probeY)) {
        this.setDirection(this.direction === 1 ? -1 : 1);
      }
    }

    body.setVelocityX(this.direction * this.speed);
  }

  setDirection(dir: 1 | -1): void {
    this.direction = dir;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(this.direction * this.speed);
    this.setFlipX(this.direction > 0);
  }

  defeat(): void {
    if (this.isDead) return;

    this.isDead = true;
    this.setTexture('robot_disabled');
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.enable = false;
    body.setVelocity(0, 0);

    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      duration: 260,
      ease: 'Linear',
      onComplete: () => {
        if (this.scene) this.destroy();
      },
    });
  }
}
