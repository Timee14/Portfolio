import type { WebAnchor } from '../types';

export interface SwingKinematicState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ropeLength: number;
}

/**
 * Selects the best overhead/forward web-swing anchor within maxRange.
 * Prefers anchors above the player and slightly ahead in facing direction.
 */
export function findNearestWebAnchor(
  playerX: number,
  playerY: number,
  anchors: WebAnchor[],
  maxRange = 275,
  facingDir: 1 | -1 = 1,
): WebAnchor | null {
  let best: WebAnchor | null = null;
  let bestScore = Infinity;

  for (const anchor of anchors) {
    const dx = anchor.x - playerX;
    const dy = anchor.y - playerY;
    const dist = Math.hypot(dx, dy);

    // Anchor must be reachable and mostly above the player
    if (dist > maxRange || dist < 36 || anchor.y > playerY + 12) {
      continue;
    }

    // Penalize anchors far behind the player's facing direction
    const forwardBonus = dx * facingDir >= -40 ? 0 : 120;
    const score = dist + forwardBonus;
    if (score < bestScore) {
      bestScore = score;
      best = anchor;
    }
  }

  return best;
}

/**
 * Advances one physics step under a taut rope/pendulum constraint while
 * preserving tangential momentum so releasing the web launches Spider-Man cleanly.
 */
export function stepPendulumSwing(
  state: SwingKinematicState,
  anchor: WebAnchor,
  dtSec: number,
  gravityY: number,
  steerInput: -1 | 0 | 1,
): SwingKinematicState {
  // 1. Apply gravity + subtle player swing pumping force
  let vx = state.vx + steerInput * 340 * dtSec;
  let vy = state.vy + gravityY * dtSec;

  // 2. Integrate candidate position
  let nx = state.x + vx * dtSec;
  let ny = state.y + vy * dtSec;

  // 3. Enforce rope length constraint when rope is taut
  const rx = nx - anchor.x;
  const ry = ny - anchor.y;
  const dist = Math.hypot(rx, ry) || 1;

  if (dist > state.ropeLength) {
    const ux = rx / dist;
    const uy = ry / dist;

    // Snap position onto rope circle
    nx = anchor.x + ux * state.ropeLength;
    ny = anchor.y + uy * state.ropeLength;

    // Remove outward radial velocity, preserving full tangential swing momentum
    const radialVel = vx * ux + vy * uy;
    if (radialVel > 0) {
      vx -= radialVel * ux;
      vy -= radialVel * uy;
    }

    // Subtle air-swing boost when pumping forward
    vx *= 0.998;
    vy *= 0.998;
  }

  // Clamp peak velocity to keep Arcade Physics & camera smooth
  const maxSpeed = 620;
  const speed = Math.hypot(vx, vy);
  if (speed > maxSpeed) {
    const scale = maxSpeed / speed;
    vx *= scale;
    vy *= scale;
  }

  return {
    x: nx,
    y: ny,
    vx,
    vy,
    ropeLength: state.ropeLength,
  };
}
