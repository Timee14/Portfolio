import Phaser from 'phaser';

/**
 * SpiderBootScene adapted from Mario's BootScene.js:
 * Procedurally generates crisp original Spider-Man, Robotic Enemy, Cyber Rooftop,
 * Web Anchor, and Collectible pixel-art textures using Phaser Graphics.
 */
export class SpiderBootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SpiderBootScene' });
  }

  create(): void {
    this.createSpiderSprites();
    this.createRobotEnemyTextures();
    this.createRooftopTiles();
    this.createCollectibleTextures();
    this.createWebAndGoalTextures();

    this.scene.start('SpiderLevelScene');
  }

  private drawSpiderFrame(
    g: Phaser.GameObjects.Graphics,
    pose: 'idle' | 'run1' | 'run2' | 'jump' | 'swing',
  ): void {
    g.clear();

    // Masked Spider-Man Head (centered around x=16, y=8)
    g.fillStyle(0xff003c, 1);
    g.fillRoundedRect(10, 2, 12, 11, 4);
    // Mask web shading
    g.fillStyle(0x990024, 1);
    g.fillRect(10, 2, 3, 11);
    // White Spider-Man eye lenses
    g.fillStyle(0x0b0a10, 1);
    g.fillRect(15, 5, 6, 4);
    g.fillStyle(0xf5f7fa, 1);
    g.fillRect(16, 6, 4, 2);

    // Muscular Red & Electric Blue Torso
    g.fillStyle(0x0084ff, 1);
    g.fillRect(10, 13, 12, 11);
    g.fillStyle(0xff003c, 1);
    g.fillRect(12, 13, 8, 9);
    // Chest Spider emblem
    g.fillStyle(0x0b0a10, 1);
    g.fillRect(15, 15, 2, 4);

    // Arms & Web-shooting pose
    if (pose === 'swing') {
      // Reaching up toward web line
      g.fillStyle(0xff003c, 1);
      g.fillRect(19, 4, 4, 10);
      g.fillStyle(0x0084ff, 1);
      g.fillRect(7, 15, 4, 7);
    } else if (pose === 'jump') {
      g.fillStyle(0xff003c, 1);
      g.fillRect(7, 11, 4, 6);
      g.fillRect(21, 10, 4, 6);
    } else if (pose === 'run1') {
      g.fillStyle(0xff003c, 1);
      g.fillRect(7, 14, 4, 7);
      g.fillRect(21, 12, 4, 6);
    } else {
      g.fillStyle(0xff003c, 1);
      g.fillRect(7, 13, 3, 8);
      g.fillRect(22, 13, 3, 8);
    }

    // Legs & Boots
    g.fillStyle(0x0084ff, 1);
    if (pose === 'run1') {
      g.fillRect(9, 24, 5, 7);
      g.fillRect(18, 23, 5, 6);
      g.fillStyle(0xff003c, 1);
      g.fillRect(8, 30, 6, 4);
      g.fillRect(18, 28, 6, 4);
    } else if (pose === 'run2') {
      g.fillRect(12, 23, 5, 7);
      g.fillRect(15, 24, 5, 7);
      g.fillStyle(0xff003c, 1);
      g.fillRect(11, 30, 6, 4);
      g.fillRect(15, 30, 6, 4);
    } else if (pose === 'jump' || pose === 'swing') {
      g.fillRect(9, 23, 5, 6);
      g.fillRect(18, 21, 5, 6);
      g.fillStyle(0xff003c, 1);
      g.fillRect(8, 28, 6, 4);
      g.fillRect(18, 26, 6, 4);
    } else {
      g.fillRect(10, 24, 5, 7);
      g.fillRect(17, 24, 5, 7);
      g.fillStyle(0xff003c, 1);
      g.fillRect(9, 31, 6, 4);
      g.fillRect(17, 31, 6, 4);
    }
  }

  private createSpiderSprites(): void {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    const poses: Array<{ key: string; pose: 'idle' | 'run1' | 'run2' | 'jump' | 'swing' }> = [
      { key: 'spider_idle', pose: 'idle' },
      { key: 'spider_run_1', pose: 'run1' },
      { key: 'spider_run_2', pose: 'run2' },
      { key: 'spider_jump', pose: 'jump' },
      { key: 'spider_swing', pose: 'swing' },
    ];

    for (const item of poses) {
      this.drawSpiderFrame(g, item.pose);
      g.generateTexture(item.key, 32, 36);
    }
    g.destroy();
  }

  private createRobotEnemyTextures(): void {
    const g = this.make.graphics({ x: 0, y: 0 }, false);

    // Robotic Sentry Drone (28x28)
    g.fillStyle(0x272a3a, 1);
    g.fillRoundedRect(2, 4, 24, 18, 5);
    // Armor trim
    g.lineStyle(2, 0x0084ff, 1);
    g.strokeRoundedRect(2, 4, 24, 18, 5);
    // Glowing Crimson Visor
    g.fillStyle(0xff003c, 1);
    g.fillRect(6, 9, 16, 5);
    g.fillStyle(0xffcc00, 1);
    g.fillRect(8, 10, 4, 3);
    g.fillRect(16, 10, 4, 3);
    // Mechanical legs / treads
    g.fillStyle(0x475569, 1);
    g.fillRect(4, 22, 7, 5);
    g.fillRect(17, 22, 7, 5);
    g.generateTexture('robot_enemy', 28, 28);

    // Disabled / Webbed Drone (28x16)
    g.clear();
    g.fillStyle(0x1e293b, 1);
    g.fillRoundedRect(2, 4, 24, 10, 3);
    // Webbing criss-cross over disabled bot
    g.lineStyle(2, 0xf5f7fa, 0.9);
    g.lineBetween(4, 4, 24, 14);
    g.lineBetween(24, 4, 4, 14);
    g.generateTexture('robot_disabled', 28, 16);
    g.destroy();
  }

  private createRooftopTiles(): void {
    const g = this.make.graphics({ x: 0, y: 0 }, false);

    // 1. Cyber Rooftop Surface (32x32)
    g.fillStyle(0x161926, 1);
    g.fillRect(0, 0, 32, 32);
    // Glowing cyan/blue rooftop ledge trim
    g.fillStyle(0x00d9ff, 1);
    g.fillRect(0, 0, 32, 3);
    g.fillStyle(0x0084ff, 1);
    g.fillRect(0, 3, 32, 3);
    // Rooftop panel seams
    g.fillStyle(0x252b40, 1);
    g.fillRect(0, 14, 32, 2);
    g.fillRect(15, 6, 2, 26);
    g.generateTexture('roof_top', 32, 32);

    // 2. Skyscraper Facade Wall with Neon Windows (32x32)
    g.clear();
    g.fillStyle(0x0d101b, 1);
    g.fillRect(0, 0, 32, 32);
    g.lineStyle(1, 0x1e2438, 1);
    g.strokeRect(0, 0, 32, 32);
    // Lit & dark skyscraper windows
    g.fillStyle(0x00d9ff, 0.42);
    g.fillRect(5, 6, 8, 9);
    g.fillStyle(0xffcc00, 0.35);
    g.fillRect(19, 6, 8, 9);
    g.fillStyle(0x1e293b, 1);
    g.fillRect(5, 19, 8, 9);
    g.fillStyle(0xff003c, 0.38);
    g.fillRect(19, 19, 8, 9);
    g.generateTexture('building_wall', 32, 32);

    // 3. Elevated Neon Skybridge Platform (32x32)
    g.clear();
    g.fillStyle(0x171b2b, 1);
    g.fillRect(0, 0, 32, 14);
    g.fillStyle(0xff003c, 1);
    g.fillRect(0, 0, 32, 3);
    g.fillStyle(0x00d9ff, 1);
    g.fillRect(0, 12, 32, 2);
    g.generateTexture('neon_platform', 32, 32);

    g.destroy();
  }

  private createCollectibleTextures(): void {
    const g = this.make.graphics({ x: 0, y: 0 }, false);

    // 1. Spider Token = 100 pts (20x20)
    g.fillStyle(0xff003c, 1);
    g.fillCircle(10, 10, 9);
    g.lineStyle(2, 0xffcc00, 1);
    g.strokeCircle(10, 10, 8);
    g.fillStyle(0xf5f7fa, 1);
    g.fillRect(9, 6, 2, 8);
    g.fillRect(6, 9, 8, 2);
    g.generateTexture('spider_token', 20, 20);

    // 2. Tech Core = 250 pts (22x22)
    g.clear();
    g.fillStyle(0x00d9ff, 1);
    g.fillRoundedRect(2, 2, 18, 18, 4);
    g.lineStyle(2, 0xf5f7fa, 1);
    g.strokeRoundedRect(3, 3, 16, 16, 3);
    g.fillStyle(0x0b0a10, 1);
    g.fillCircle(11, 11, 4);
    g.fillStyle(0x0084ff, 1);
    g.fillCircle(11, 11, 2);
    g.generateTexture('tech_core', 22, 22);

    // 3. Pizza Slice = 500 pts (22x22)
    g.clear();
    g.fillStyle(0xd97706, 1);
    g.fillRect(3, 2, 16, 4); // golden crust
    g.fillStyle(0xffcc00, 1);
    g.fillTriangle(3, 6, 19, 6, 11, 20); // melted cheese
    g.fillStyle(0xff003c, 1);
    g.fillCircle(9, 9, 2); // pepperoni
    g.fillCircle(13, 11, 2);
    g.fillCircle(11, 14, 1.8);
    g.generateTexture('pizza_slice', 22, 22);

    g.destroy();
  }

  private createWebAndGoalTextures(): void {
    const g = this.make.graphics({ x: 0, y: 0 }, false);

    // Web Anchor Drone Hook (20x20)
    g.fillStyle(0x11121c, 1);
    g.fillCircle(10, 10, 8);
    g.lineStyle(2, 0x00d9ff, 1);
    g.strokeCircle(10, 10, 8);
    g.fillStyle(0xffcc00, 1);
    g.fillCircle(10, 10, 3);
    g.generateTexture('web_anchor', 20, 20);

    // Web Projectile Bolt (18x8)
    g.clear();
    g.fillStyle(0xf5f7fa, 1);
    g.fillRoundedRect(0, 2, 18, 4, 2);
    g.fillStyle(0x00d9ff, 0.85);
    g.fillRect(10, 1, 6, 6);
    g.generateTexture('web_shot', 18, 8);

    // Mission Extraction Portal Beacon (36x96)
    g.clear();
    g.fillStyle(0x11121c, 1);
    g.fillRoundedRect(2, 4, 32, 90, 8);
    g.lineStyle(3, 0x00d9ff, 1);
    g.strokeRoundedRect(2, 4, 32, 90, 8);
    g.fillStyle(0xff003c, 0.75);
    g.fillRoundedRect(8, 12, 20, 72, 6);
    g.fillStyle(0xffcc00, 1);
    g.fillCircle(18, 22, 5);
    g.generateTexture('mission_goal', 36, 96);

    g.destroy();
  }
}
