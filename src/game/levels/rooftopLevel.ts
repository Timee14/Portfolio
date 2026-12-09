import {
  TILE_SIZE,
  type CollectibleSpawn,
  type EnemySpawn,
  type RooftopBuildingMeta,
  type RooftopLevelData,
  type WebAnchor,
} from '../types';

const LEVEL_WIDTH = 114; // 114 * 32 = 3648px skyline run
const LEVEL_HEIGHT = 14; // 14 * 32 = 448px

/**
 * Building rooftops forming Sector 01: Neo-Manhattan Skyline.
 * Tile values: 0 = air/gap, 1 = cyber rooftop surface, 2 = skyscraper facade, 3 = neon skybridge.
 */
const BUILDINGS: RooftopBuildingMeta[] = [
  { startCol: 0, endCol: 14, topRow: 11, accentColor: 0x00d9ff },
  { startCol: 18, endCol: 29, topRow: 10, accentColor: 0xff003c },
  { startCol: 34, endCol: 46, topRow: 9, accentColor: 0x168bff },
  { startCol: 52, endCol: 64, topRow: 11, accentColor: 0xffcc00 },
  { startCol: 70, endCol: 83, topRow: 9, accentColor: 0x00d9ff },
  { startCol: 89, endCol: 113, topRow: 10, accentColor: 0xff003c },
];

function buildTiles(): number[][] {
  const tiles = Array.from({ length: LEVEL_HEIGHT }, () =>
    Array.from({ length: LEVEL_WIDTH }, () => 0),
  );

  for (const b of BUILDINGS) {
    for (let col = b.startCol; col <= b.endCol; col++) {
      tiles[b.topRow][col] = 1;
      for (let row = b.topRow + 1; row < LEVEL_HEIGHT; row++) {
        tiles[row][col] = 2;
      }
    }
  }

  // Elevated neon skybridges & platforms for vertical exploration
  const bridges: Array<{ row: number; startCol: number; endCol: number }> = [
    { row: 7, startCol: 8, endCol: 12 },
    { row: 6, startCol: 22, endCol: 26 },
    { row: 6, startCol: 56, endCol: 61 },
    { row: 6, startCol: 94, endCol: 99 },
  ];

  for (const br of bridges) {
    for (let col = br.startCol; col <= br.endCol; col++) {
      tiles[br.row][col] = 3;
    }
  }

  return tiles;
}

const WEB_ANCHORS: WebAnchor[] = [
  { id: 'anchor-1', x: 16 * TILE_SIZE, y: 116 },
  { id: 'anchor-2', x: 31.5 * TILE_SIZE, y: 102 },
  { id: 'anchor-3', x: 49 * TILE_SIZE, y: 98 },
  { id: 'anchor-4', x: 67 * TILE_SIZE, y: 108 },
  { id: 'anchor-5', x: 86 * TILE_SIZE, y: 96 },
  { id: 'anchor-6', x: 102 * TILE_SIZE, y: 114 },
];

const COLLECTIBLES: CollectibleSpawn[] = [
  // Rooftop 1 tokens + elevated core
  { x: 6 * TILE_SIZE, y: 10 * TILE_SIZE, kind: 'token' },
  { x: 10 * TILE_SIZE, y: 6 * TILE_SIZE, kind: 'core' },
  { x: 12 * TILE_SIZE, y: 10 * TILE_SIZE, kind: 'token' },

  // Gap 1 swing arc token
  { x: 16 * TILE_SIZE, y: 7.5 * TILE_SIZE, kind: 'token' },

  // Rooftop 2 + high skybridge Pizza
  { x: 20 * TILE_SIZE, y: 9 * TILE_SIZE, kind: 'token' },
  { x: 24 * TILE_SIZE, y: 5 * TILE_SIZE, kind: 'pizza' },
  { x: 27 * TILE_SIZE, y: 9 * TILE_SIZE, kind: 'core' },

  // Gap 2 swing arc core
  { x: 31.5 * TILE_SIZE, y: 7 * TILE_SIZE, kind: 'core' },

  // Rooftop 3
  { x: 37 * TILE_SIZE, y: 8 * TILE_SIZE, kind: 'token' },
  { x: 41 * TILE_SIZE, y: 8 * TILE_SIZE, kind: 'token' },
  { x: 44 * TILE_SIZE, y: 8 * TILE_SIZE, kind: 'core' },

  // Gap 3 swing arc
  { x: 49 * TILE_SIZE, y: 7 * TILE_SIZE, kind: 'token' },

  // Rooftop 4 + skybridge Pizza
  { x: 54 * TILE_SIZE, y: 10 * TILE_SIZE, kind: 'token' },
  { x: 58.5 * TILE_SIZE, y: 5 * TILE_SIZE, kind: 'pizza' },
  { x: 62 * TILE_SIZE, y: 10 * TILE_SIZE, kind: 'token' },

  // Gap 4 swing arc
  { x: 67 * TILE_SIZE, y: 7.5 * TILE_SIZE, kind: 'core' },

  // Rooftop 5
  { x: 74 * TILE_SIZE, y: 8 * TILE_SIZE, kind: 'token' },
  { x: 78 * TILE_SIZE, y: 8 * TILE_SIZE, kind: 'core' },
  { x: 81 * TILE_SIZE, y: 8 * TILE_SIZE, kind: 'token' },

  // Gap 5 swing arc
  { x: 86 * TILE_SIZE, y: 7 * TILE_SIZE, kind: 'token' },

  // Final Rooftop sprint + Pizza
  { x: 92 * TILE_SIZE, y: 9 * TILE_SIZE, kind: 'token' },
  { x: 96.5 * TILE_SIZE, y: 5 * TILE_SIZE, kind: 'pizza' },
  { x: 102 * TILE_SIZE, y: 9 * TILE_SIZE, kind: 'core' },
];

const ENEMIES: EnemySpawn[] = [
  { x: 22 * TILE_SIZE, y: 9 * TILE_SIZE, speed: 68 },
  { x: 39 * TILE_SIZE, y: 8 * TILE_SIZE, speed: 75 },
  { x: 57 * TILE_SIZE, y: 10 * TILE_SIZE, speed: 78 },
  { x: 75 * TILE_SIZE, y: 8 * TILE_SIZE, speed: 82 },
  { x: 95 * TILE_SIZE, y: 9 * TILE_SIZE, speed: 85 },
  { x: 104 * TILE_SIZE, y: 9 * TILE_SIZE, speed: 88 },
];

export const ROOFTOP_LEVEL_1: RooftopLevelData = {
  name: 'Sector 01: Neo-Manhattan Skyline',
  width: LEVEL_WIDTH,
  height: LEVEL_HEIGHT,
  tileSize: TILE_SIZE,
  playerStart: { x: 80, y: 10 * TILE_SIZE },
  goal: { x: 109 * TILE_SIZE, y: 10 * TILE_SIZE },
  tiles: buildTiles(),
  buildings: BUILDINGS,
  webAnchors: WEB_ANCHORS,
  collectibles: COLLECTIBLES,
  enemies: ENEMIES,
};

/**
 * Reused from Mario's LevelScene.hasGroundAt helper so patrolling robotic enemies
 * reverse cleanly at rooftop building gaps.
 */
export function hasGroundAtTile(
  level: RooftopLevelData,
  worldX: number,
  worldY: number,
): boolean {
  const col = Math.floor(worldX / level.tileSize);
  const row = Math.floor(worldY / level.tileSize);

  if (row < 0 || row >= level.height || col < 0 || col >= level.width) {
    return false;
  }

  return level.tiles[row][col] > 0;
}
