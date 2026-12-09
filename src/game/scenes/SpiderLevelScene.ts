import Phaser from 'phaser';
import { CollectibleItem } from '../entities/CollectibleItem';
import { RobotEnemy } from '../entities/RobotEnemy';
import { SpiderPlayer } from '../entities/SpiderPlayer';
import { WebProjectile } from '../entities/WebProjectile';
import { hasGroundAtTile, ROOFTOP_LEVEL_1 } from '../levels/rooftopLevel';
import { InputManager } from '../managers/InputManager';
import { ScoreManager } from '../managers/ScoreManager';
import type { GameStatus, HudSnapshot, TouchInputState, WebAnchor } from '../types';

export const SPIDER_HUD_EVENT = 'spider:hud';

/**
 * SpiderLevelScene adapted from Mario's LevelScene.js:
 * - Reuses tilemap staticGroup geometry, enemy ground-probe AI, collectible overlap,
 *   pit fall respawn, and goal trigger.
 * - Adds Neo-Manhattan parallax skyline, web-swing anchor highlights + live rope rendering,
 *   web projectile shooting with cooldown, Spider-Sense danger indicators, and clean Pause/Resume.
 */
export class SpiderLevelScene extends Phaser.Scene {
  private player!: SpiderPlayer;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private collectibleGroup!: Phaser.Physics.Arcade.Group;
  private enemyGroup!: Phaser.Physics.Arcade.Group;
  private projectileGroup!: Phaser.Physics.Arcade.Group;
  private goalBeacon!: Phaser.Physics.Arcade.Sprite;

  private anchorSprites = new Map<string, Phaser.GameObjects.Image>();
  private webLineGraphics!: Phaser.GameObjects.Graphics;
  private spiderSenseGraphics!: Phaser.GameObjects.Graphics;

  private inputManager!: InputManager;
  private scoreManager!: ScoreManager;

  private status: GameStatus = 'playing';
  private levelData = ROOFTOP_LEVEL_1;
  private levelWidthPx = 0;
  private levelHeightPx = 0;
  private lastHudEmitTime = 0;
  private activeNearbyAnchor: WebAnchor | null = null;
  private dangerDetected = false;

  constructor() {
    super({ key: 'SpiderLevelScene' });
  }

  create(): void {
    this.levelData = ROOFTOP_LEVEL_1;
    this.levelWidthPx = this.levelData.width * this.levelData.tileSize;
    this.levelHeightPx = this.levelData.height * this.levelData.tileSize;
    this.status = 'playing';
    this.activeNearbyAnchor = null;
    this.dangerDetected = false;

    this.cameras.main.setBackgroundColor('#0B0A10');
    this.physics.world.setBounds(0, 0, this.levelWidthPx, this.levelHeightPx + 180);

    this.scoreManager = new ScoreManager();
    this.scoreManager.resetRun();

    this.inputManager = new InputManager({
      onPauseToggle: () => this.togglePause(),
      onEscape: () => this.handleEscapeKey(),
    });

    this.createParallaxCityBackground();
    this.createRooftopGeometry();
    this.createWebAnchors();
    this.createCollectibles();
    this.createGoalPortal();

    const start = this.levelData.playerStart;
    this.player = new SpiderPlayer(this, start.x, start.y);

    this.createEnemies();
    this.projectileGroup = this.physics.add.group();

    this.webLineGraphics = this.add.graphics().setDepth(19);
    this.spiderSenseGraphics = this.add.graphics().setDepth(25);

    this.cameras.main.setBounds(0, 0, this.levelWidthPx, this.levelHeightPx);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    this.setupCollisions();
    this.emitHud(true);

    this.events.once('shutdown', this.cleanupScene, this);
    this.events.once('destroy', this.cleanupScene, this);
  }

  private cleanupScene(): void {
    this.inputManager?.destroy();
    this.anchorSprites.clear();
  }

  private createParallaxCityBackground(): void {
    // Subtle dark starfield / cyber grid sky
    const farLayer = this.add.graphics().setScrollFactor(0.18).setDepth(1);
    farLayer.fillStyle(0x101322, 1);
    for (let x = 0; x < 1400; x += 95) {
      const h = 140 + ((x * 37) % 150);
      farLayer.fillRect(x, this.levelHeightPx - h, 72, h);
      farLayer.fillStyle(0x0084ff, 0.22);
      farLayer.fillRect(x + 12, this.levelHeightPx - h + 18, 8, 10);
      farLayer.fillRect(x + 36, this.levelHeightPx - h + 38, 8, 10);
      farLayer.fillStyle(0x101322, 1);
    }

    // Mid-distance neon-lit towers
    const midLayer = this.add.graphics().setScrollFactor(0.42).setDepth(2);
    for (let x = 30; x < 2100; x += 135) {
      const h = 110 + ((x * 53) % 140);
      midLayer.fillStyle(0x14182b, 0.95);
      midLayer.fillRect(x, this.levelHeightPx - h, 96, h);
      midLayer.lineStyle(1, 0xff003c, 0.25);
      midLayer.strokeRect(x, this.levelHeightPx - h, 96, h);
      midLayer.fillStyle(0x00d9ff, 0.35);
      midLayer.fillRect(x + 14, this.levelHeightPx - h + 14, 10, 12);
      midLayer.fillStyle(0xffcc00, 0.28);
      midLayer.fillRect(x + 54, this.levelHeightPx - h + 30, 10, 12);
    }
  }

  private createRooftopGeometry(): void {
    this.platforms = this.physics.add.staticGroup();
    const { tiles, tileSize } = this.levelData;

    for (let row = 0; row < tiles.length; row++) {
      for (let col = 0; col < tiles[row].length; col++) {
        const tileType = tiles[row][col];
        if (tileType === 0) continue;

        const x = col * tileSize + tileSize / 2;
        const y = row * tileSize + tileSize / 2;
        const texture =
          tileType === 1 ? 'roof_top' : tileType === 3 ? 'neon_platform' : 'building_wall';

        const block = this.platforms.create(x, y, texture) as Phaser.Physics.Arcade.Sprite;
        block.setDepth(6);
      }
    }
  }

  private createWebAnchors(): void {
    for (const anchor of this.levelData.webAnchors) {
      const sprite = this.add.image(anchor.x, anchor.y, 'web_anchor').setDepth(12);
      this.anchorSprites.set(anchor.id, sprite);
    }
  }

  private createCollectibles(): void {
    this.collectibleGroup = this.physics.add.group({
      allowGravity: false,
      immovable: true,
    });

    for (const spawn of this.levelData.collectibles) {
      const item = new CollectibleItem(this, spawn.x, spawn.y, spawn.kind);
      this.collectibleGroup.add(item);
      (item.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    }
  }

  private createEnemies(): void {
    this.enemyGroup = this.physics.add.group();
    const groundCheck = (wx: number, wy: number) => hasGroundAtTile(this.levelData, wx, wy);

    for (const spawn of this.levelData.enemies) {
      const enemy = new RobotEnemy(this, spawn.x, spawn.y, spawn.speed ?? 75, groundCheck);
      this.enemyGroup.add(enemy);
    }
  }

  private createGoalPortal(): void {
    const g = this.levelData.goal;
    this.goalBeacon = this.physics.add
      .staticSprite(g.x, g.y - 48, 'mission_goal')
      .setDepth(10);
    this.goalBeacon.setSize(32, 92);
  }

  private setupCollisions(): void {
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.enemyGroup, this.platforms);

    this.physics.add.collider(this.enemyGroup, this.enemyGroup, (obj1, obj2) => {
      const e1 = obj1 as RobotEnemy;
      const e2 = obj2 as RobotEnemy;
      e1.setDirection(e1.direction === 1 ? -1 : 1);
      e2.setDirection(e2.direction === 1 ? -1 : 1);
    });

    this.physics.add.overlap(this.player, this.collectibleGroup, (_p, itemObj) => {
      const item = itemObj as CollectibleItem;
      if (item.isCollected) return;
      item.collect();
      this.scoreManager.collect(item.kind);
      this.emitHud(true);
    });

    this.physics.add.collider(this.player, this.enemyGroup, (_p, enemyObj) => {
      this.handlePlayerEnemyCollision(enemyObj as RobotEnemy);
    });

    this.physics.add.overlap(this.projectileGroup, this.enemyGroup, (projObj, enemyObj) => {
      const proj = projObj as WebProjectile;
      const enemy = enemyObj as RobotEnemy;
      if (enemy.isDead) return;
      proj.destroy();
      enemy.defeat();
      this.scoreManager.recordEnemyDefeated();
      this.emitHud(true);
    });

    this.physics.add.overlap(this.player, this.goalBeacon, () => {
      this.handleReachGoal();
    });
  }

  private handlePlayerEnemyCollision(enemy: RobotEnemy): void {
    if (enemy.isDead || this.player.isDead || this.status !== 'playing') return;

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const isStomping = body.velocity.y > 0 && this.player.y < enemy.y - 8;

    if (isStomping) {
      this.player.bounceOffEnemy();
      enemy.defeat();
      this.scoreManager.recordEnemyDefeated();
      this.emitHud(true);
      return;
    }

    if (!this.player.isInvincible) {
      this.applyPlayerDamage(50);
    }
  }

  private applyPlayerDamage(amount: number): void {
    if (this.status !== 'playing') return;

    this.player.health = Math.max(0, this.player.health - amount);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setVelocityY(-210);

    if (this.player.health <= 0) {
      this.player.lives -= 1;
      if (this.player.lives <= 0) {
        this.triggerEndState('game_over');
        return;
      }
      this.player.health = this.player.maxHealth;
    }

    this.player.makeInvincible(1500);
    this.emitHud(true);
  }

  private handleFallInGap(): void {
    if (this.status !== 'playing') return;

    this.player.lives -= 1;
    if (this.player.lives <= 0) {
      this.player.health = 0;
      this.triggerEndState('game_over');
      return;
    }

    const start = this.levelData.playerStart;
    this.player.respawn(start.x, start.y);
    this.emitHud(true);
  }

  private handleReachGoal(): void {
    if (this.status !== 'playing' || this.player.isVictorious) return;

    this.player.isVictorious = true;
    this.player.releaseWeb();
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    body.setAllowGravity(false);

    this.scoreManager.recordMissionClear();
    this.triggerEndState('mission_accomplished');
  }

  private triggerEndState(outcome: 'game_over' | 'mission_accomplished'): void {
    this.status = outcome;
    this.player.isDead = outcome === 'game_over';
    this.physics.pause();
    this.emitHud(true);
  }

  setExternalTouchInput(next: Partial<TouchInputState>): void {
    this.inputManager?.setTouchInput(next);
  }

  togglePause(): void {
    if (this.status === 'playing') {
      this.pauseGame();
    } else if (this.status === 'paused') {
      this.resumeGame();
    }
  }

  pauseGame(): void {
    if (this.status !== 'playing') return;
    this.status = 'paused';
    this.physics.pause();
    this.emitHud(true);
  }

  resumeGame(): void {
    if (this.status !== 'paused') return;
    this.status = 'playing';
    this.physics.resume();
    this.emitHud(true);
  }

  restartMission(): void {
    this.scene.restart();
  }

  private handleEscapeKey(): void {
    if (typeof document !== 'undefined' && document.fullscreenElement) {
      void document.exitFullscreen();
    }
    if (this.status === 'playing') {
      this.pauseGame();
    }
  }

  override update(time: number, delta: number): void {
    if (this.status !== 'playing') {
      return;
    }

    const input = this.inputManager.consumeFrameInput();
    const { nearbyAnchor, shouldShootWeb } = this.player.updatePlayer(
      time,
      delta,
      input,
      this.levelData.webAnchors,
    );
    this.activeNearbyAnchor = nearbyAnchor;

    if (shouldShootWeb) {
      const bolt = new WebProjectile(
        this,
        this.player.x + this.player.facingDir * 16,
        this.player.y - 2,
        this.player.facingDir,
      );
      this.projectileGroup.add(bolt);
      (bolt.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    }

    // Update enemies & check Spider-Sense proximity
    let enemyNear = false;
    this.enemyGroup.getChildren().forEach((child) => {
      const enemy = child as RobotEnemy;
      if (enemy.active) {
        enemy.updateEnemy();
        if (!enemy.isDead && Math.hypot(enemy.x - this.player.x, enemy.y - this.player.y) < 175) {
          enemyNear = true;
        }
      }
    });

    this.projectileGroup.getChildren().forEach((child) => {
      const bolt = child as WebProjectile;
      if (bolt.active) bolt.updateProjectile();
    });

    this.dangerDetected = enemyNear || this.player.y > this.levelHeightPx - 44;

    this.scoreManager.updateDistance(this.player.x, this.levelData.playerStart.x);

    if (this.player.y > this.levelHeightPx + 50) {
      this.handleFallInGap();
      return;
    }

    this.renderWebAndSpiderSense(time);

    if (time - this.lastHudEmitTime > 70) {
      this.lastHudEmitTime = time;
      this.emitHud(false, time);
    }
  }

  private renderWebAndSpiderSense(time: number): void {
    this.webLineGraphics.clear();
    this.spiderSenseGraphics.clear();

    // Highlight reachable anchor vs inactive anchors
    for (const anchor of this.levelData.webAnchors) {
      const sprite = this.anchorSprites.get(anchor.id);
      if (!sprite) continue;
      const isTarget =
        this.player.activeAnchor?.id === anchor.id || this.activeNearbyAnchor?.id === anchor.id;
      sprite.setScale(isTarget ? 1.35 : 1);
      sprite.setTint(isTarget ? 0x00d9ff : 0x94a3b8);
    }

    // Draw taut white-cyan web line when swinging
    if (this.player.activeAnchor) {
      this.webLineGraphics.lineStyle(2.5, 0xf5f7fa, 0.95);
      this.webLineGraphics.lineBetween(
        this.player.x + this.player.facingDir * 6,
        this.player.y - 8,
        this.player.activeAnchor.x,
        this.player.activeAnchor.y,
      );
    } else if (this.activeNearbyAnchor) {
      // Subtle targeting indicator arc on nearest reachable anchor
      this.webLineGraphics.lineStyle(1.4, 0x00d9ff, 0.55);
      this.webLineGraphics.strokeCircle(
        this.activeNearbyAnchor.x,
        this.activeNearbyAnchor.y,
        15 + Math.sin(time / 120) * 3,
      );
    }

    // Render comic Spider-Sense danger zigzags above head
    if (this.dangerDetected) {
      const px = this.player.x;
      const py = this.player.y - 26;
      const pulse = Math.sin(time / 65) * 2;
      this.spiderSenseGraphics.lineStyle(2, 0xffcc00, 0.95);
      this.spiderSenseGraphics.lineBetween(px - 14, py, px - 9, py - 7 + pulse);
      this.spiderSenseGraphics.lineBetween(px - 9, py - 7 + pulse, px - 5, py - 2);
      this.spiderSenseGraphics.lineBetween(px + 14, py, px + 9, py - 7 + pulse);
      this.spiderSenseGraphics.lineBetween(px + 9, py - 7 + pulse, px + 5, py - 2);
      this.spiderSenseGraphics.lineStyle(1.5, 0xff003c, 0.9);
      this.spiderSenseGraphics.lineBetween(px, py - 3, px, py - 11 + pulse);
    }
  }

  private emitHud(force: boolean, time = 0): void {
    if (force) this.lastHudEmitTime = time;
    const snapshot: HudSnapshot = {
      status: this.status,
      score: this.scoreManager.score,
      personalBest: this.scoreManager.personalBest,
      distanceMeters: this.scoreManager.distanceMeters,
      health: this.player.health,
      maxHealth: this.player.maxHealth,
      lives: this.player.lives,
      tokens: this.scoreManager.tokens,
      cores: this.scoreManager.cores,
      pizzas: this.scoreManager.pizzas,
      enemiesDefeated: this.scoreManager.enemiesDefeated,
      spiderSense: this.dangerDetected,
      isSwinging: Boolean(this.player.activeAnchor),
      canAttachWeb: Boolean(this.activeNearbyAnchor),
      webCooldownRatio: this.player.getWebCooldownRatio(this.time.now),
    };
    this.game.events.emit(SPIDER_HUD_EVENT, snapshot);
  }
}
