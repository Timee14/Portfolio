import Phaser from 'phaser';
import type { InputSnapshot } from '../managers/InputManager';
import {
  findNearestWebAnchor,
  stepPendulumSwing,
} from '../physics/webSwingPhysics';
import { GRAVITY_Y, type WebAnchor } from '../types';

/**
 * SpiderPlayer adapted directly from Mario's Player.js:
 * - Reuses Arcade Physics, coyote time (130ms), jump buffering (120ms),
 *   variable jump cut, invincibility blink tween, bounceOffEnemy(), and respawn().
 * - Adds web-swinging pendulum physics (Hold E / Release E with momentum preservation),
 *   web-shooter projectile cooldown, health (0-100) + lives (3), and animation states.
 */
export class SpiderPlayer extends Phaser.Physics.Arcade.Sprite {
  readonly moveSpeed = 240;
  readonly jumpForce = -485;
  readonly minJumpVelocity = -150;
  readonly coyoteDurationMs = 130;
  readonly jumpBufferDurationMs = 120;
  readonly webShootCooldownMs = 420;

  lastGroundTime = 0;
  lastJumpPressTime = 0;
  lastWebShotTime = -999;

  health = 100;
  readonly maxHealth = 100;
  lives = 3;

  isInvincible = false;
  isDead = false;
  isVictorious = false;
  facingDir: 1 | -1 = 1;

  activeAnchor: WebAnchor | null = null;
  ropeLength = 0;

  private blinkTween?: Phaser.Tweens.Tween;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'spider_idle');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(false);
    this.setSize(20, 32);
    this.setOffset(6, 4);
    this.setDepth(20);
  }

  updatePlayer(
    time: number,
    deltaMs: number,
    input: InputSnapshot,
    anchors: WebAnchor[],
  ): {
    nearbyAnchor: WebAnchor | null;
    shouldShootWeb: boolean;
  } {
    if (this.isDead || this.isVictorious) {
      return { nearbyAnchor: null, shouldShootWeb: false };
    }

    const body = this.body as Phaser.Physics.Arcade.Body;
    const onGround = body.blocked.down || body.touching.down;

    if (onGround) {
      this.lastGroundTime = time;
    }

    if (input.left && !input.right) this.facingDir = -1;
    else if (input.right && !input.left) this.facingDir = 1;

    this.setFlipX(this.facingDir < 0);

    const nearbyAnchor = findNearestWebAnchor(this.x, this.y, anchors, 275, this.facingDir);

    // 1. Web Swinging (Hold E to attach & swing, Release E to launch with momentum)
    if (input.swingHeld) {
      if (!this.activeAnchor && nearbyAnchor && !onGround) {
        this.attachWeb(nearbyAnchor);
      } else if (!this.activeAnchor && nearbyAnchor && onGround && input.jumpJustPressed) {
        // Allow quick jump-into-swing directly off rooftops
        body.setVelocityY(-240);
        this.attachWeb(nearbyAnchor);
      }
    } else if (this.activeAnchor) {
      this.releaseWeb();
    }

    if (this.activeAnchor) {
      body.setAllowGravity(false);
      const steer: -1 | 0 | 1 = input.left && !input.right ? -1 : input.right && !input.left ? 1 : 0;
      const dtSec = Math.min(0.033, deltaMs / 1000);
      const next = stepPendulumSwing(
        {
          x: this.x,
          y: this.y,
          vx: body.velocity.x,
          vy: body.velocity.y,
          ropeLength: this.ropeLength,
        },
        this.activeAnchor,
        dtSec,
        GRAVITY_Y,
        steer,
      );

      this.setPosition(next.x, next.y);
      body.setVelocity(next.vx, next.vy);
      this.setTexture('spider_swing');
    } else {
      body.setAllowGravity(true);

      // 2. Standard horizontal movement (preserving launch air momentum when no horizontal key held in midair)
      if (input.left && !input.right) {
        body.setVelocityX(-this.moveSpeed);
      } else if (input.right && !input.left) {
        body.setVelocityX(this.moveSpeed);
      } else if (onGround) {
        body.setVelocityX(0);
      } else {
        // Gentle air drag preserves momentum after web release!
        body.setVelocityX(body.velocity.x * 0.985);
      }

      // 3. Coyote Time + Jump Buffering (from Mario Player.js)
      if (input.jumpJustPressed) {
        this.lastJumpPressTime = time;
      }

      const canCoyoteJump = time - this.lastGroundTime <= this.coyoteDurationMs;
      const hasBufferedJump = time - this.lastJumpPressTime <= this.jumpBufferDurationMs;

      if (hasBufferedJump && canCoyoteJump && body.velocity.y >= -20) {
        body.setVelocityY(this.jumpForce);
        this.lastGroundTime = 0;
        this.lastJumpPressTime = 0;
      }

      // 4. Variable jump height cut
      if (!input.jumpHeld && body.velocity.y < this.minJumpVelocity) {
        body.setVelocityY(this.minJumpVelocity);
      }

      // 5. Sprite frame selection
      if (!onGround) {
        this.setTexture('spider_jump');
      } else if (Math.abs(body.velocity.x) > 15) {
        const frame = Math.floor(time / 110) % 2 === 0 ? 'spider_run_1' : 'spider_run_2';
        this.setTexture(frame);
      } else {
        this.setTexture('spider_idle');
      }
    }

    // 6. Web Projectile Cooldown
    let shouldShootWeb = false;
    if (input.shootJustPressed && time - this.lastWebShotTime >= this.webShootCooldownMs) {
      this.lastWebShotTime = time;
      shouldShootWeb = true;
    }

    return { nearbyAnchor, shouldShootWeb };
  }

  attachWeb(anchor: WebAnchor): void {
    this.activeAnchor = anchor;
    const rawDist = Math.hypot(this.x - anchor.x, this.y - anchor.y);
    this.ropeLength = Phaser.Math.Clamp(rawDist, 72, 235);

    const body = this.body as Phaser.Physics.Arcade.Body;
    // Slight forward impulse if attaching from near standstill
    if (Math.abs(body.velocity.x) < 120) {
      body.setVelocityX(this.facingDir * 190);
    }
  }

  releaseWeb(): void {
    if (!this.activeAnchor) return;
    this.activeAnchor = null;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(true);
    // Slight upward pop when releasing forward swing for crisp rooftop traversal
    if (body.velocity.y < 80) {
      body.setVelocityY(Math.min(body.velocity.y, -180));
    }
  }

  getWebCooldownRatio(time: number): number {
    const elapsed = time - this.lastWebShotTime;
    if (elapsed >= this.webShootCooldownMs) return 0;
    return Math.max(0, 1 - elapsed / this.webShootCooldownMs);
  }

  makeInvincible(durationMs = 1500): void {
    if (this.isInvincible) return;
    this.isInvincible = true;

    this.blinkTween = this.scene.tweens.add({
      targets: this,
      alpha: { from: 0.25, to: 1.0 },
      ease: 'Linear',
      duration: 100,
      repeat: Math.floor(durationMs / 100) - 1,
      yoyo: true,
      onComplete: () => {
        this.alpha = 1.0;
        this.isInvincible = false;
      },
    });
  }

  bounceOffEnemy(): void {
    this.releaseWeb();
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocityY(-340);
  }

  respawn(x: number, y: number): void {
    this.releaseWeb();
    this.health = this.maxHealth;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    this.setPosition(x, y);
    this.makeInvincible(1500);
  }

  override destroy(fromScene?: boolean): void {
    this.blinkTween?.stop();
    super.destroy(fromScene);
  }
}
