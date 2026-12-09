export type GameStatus =
  | 'start'
  | 'playing'
  | 'paused'
  | 'game_over'
  | 'mission_accomplished';

export type CollectibleKind = 'token' | 'core' | 'pizza';

export const COLLECTIBLE_POINTS: Record<CollectibleKind, number> = {
  token: 100,
  core: 250,
  pizza: 500,
};

export const ENEMY_DEFEAT_POINTS = 150;
export const MISSION_CLEAR_BONUS = 1000;

export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 450;
export const TILE_SIZE = 32;
export const GRAVITY_Y = 900;

export interface WebAnchor {
  id: string;
  x: number;
  y: number;
}

export interface CollectibleSpawn {
  x: number;
  y: number;
  kind: CollectibleKind;
}

export interface EnemySpawn {
  x: number;
  y: number;
  speed?: number;
}

export interface RooftopBuildingMeta {
  startCol: number;
  endCol: number;
  topRow: number;
  accentColor: number;
}

export interface RooftopLevelData {
  name: string;
  width: number;
  height: number;
  tileSize: number;
  playerStart: { x: number; y: number };
  goal: { x: number; y: number };
  tiles: number[][];
  buildings: RooftopBuildingMeta[];
  webAnchors: WebAnchor[];
  collectibles: CollectibleSpawn[];
  enemies: EnemySpawn[];
}

export interface HudSnapshot {
  status: GameStatus;
  score: number;
  personalBest: number;
  distanceMeters: number;
  health: number;
  maxHealth: number;
  lives: number;
  tokens: number;
  cores: number;
  pizzas: number;
  enemiesDefeated: number;
  spiderSense: boolean;
  isSwinging: boolean;
  canAttachWeb: boolean;
  webCooldownRatio: number; // 0 = ready, 1 = just fired
}

export interface TouchInputState {
  left: boolean;
  right: boolean;
  jump: boolean;
  swing: boolean;
  shoot: boolean;
}
