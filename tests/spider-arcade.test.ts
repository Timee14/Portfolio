import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hasGroundAtTile, ROOFTOP_LEVEL_1 } from '../src/game/levels/rooftopLevel.js';
import { InputManager } from '../src/game/managers/InputManager.js';
import { BEST_SCORE_STORAGE_KEY, ScoreManager, type ScoreStorage } from '../src/game/managers/ScoreManager.js';
import {
  findNearestWebAnchor,
  stepPendulumSwing,
} from '../src/game/physics/webSwingPhysics.js';
import { GRAVITY_Y } from '../src/game/types.js';

function createMemoryStorage(): ScoreStorage {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
  };
}

describe('SPIDER-MAN: ACROSS THE CODE-VERSE Core Engine Systems', () => {
  it('ScoreManager awards exact collectible points and persists personal best', () => {
    const storage = createMemoryStorage();
    const sm = new ScoreManager(storage);

    assert.equal(sm.collect('token'), 100);
    assert.equal(sm.collect('core'), 250);
    assert.equal(sm.collect('pizza'), 500);
    assert.equal(sm.recordEnemyDefeated(), 150);
    assert.equal(sm.score, 1000);
    assert.equal(sm.personalBest, 1000);
    assert.equal(storage.getItem(BEST_SCORE_STORAGE_KEY), '1000');

    sm.resetRun();
    assert.equal(sm.score, 0);
    assert.equal(sm.personalBest, 1000);

    sm.recordMissionClear();
    assert.equal(sm.score, 1000);
  });

  it('findNearestWebAnchor locates valid overhead anchors within range', () => {
    const anchor1 = ROOFTOP_LEVEL_1.webAnchors[0];
    const found = findNearestWebAnchor(anchor1.x - 90, anchor1.y + 160, ROOFTOP_LEVEL_1.webAnchors);
    assert.equal(found?.id, anchor1.id);

    const tooFar = findNearestWebAnchor(0, 420, ROOFTOP_LEVEL_1.webAnchors, 120);
    assert.equal(tooFar, null);
  });

  it('stepPendulumSwing enforces rope constraint and preserves swing momentum', () => {
    const anchor = { id: 'test', x: 500, y: 100 };
    let state = { x: 400, y: 220, vx: 180, vy: 50, ropeLength: Math.hypot(100, 120) };

    for (let i = 0; i < 20; i++) {
      state = stepPendulumSwing(state, anchor, 0.016, GRAVITY_Y, 1);
      const dist = Math.hypot(state.x - anchor.x, state.y - anchor.y);
      assert.ok(dist <= state.ropeLength + 0.5, `rope length exceeded: ${dist}`);
    }

    // Swinging rightward under anchor should sustain strong positive forward velocity
    assert.ok(state.vx > 180, `expected forward momentum gain, got vx=${state.vx}`);
  });

  it('hasGroundAtTile detects rooftop solids vs building gaps accurately', () => {
    // Col 5, Row 11 is Building 1 rooftop
    assert.equal(hasGroundAtTile(ROOFTOP_LEVEL_1, 5 * 32 + 16, 11 * 32 + 16), true);
    // Col 16 is Gap 1 between Building 1 (0..14) and Building 2 (18..29)
    assert.equal(hasGroundAtTile(ROOFTOP_LEVEL_1, 16 * 32 + 16, 11 * 32 + 16), false);
    // Out of bounds returns false
    assert.equal(hasGroundAtTile(ROOFTOP_LEVEL_1, -10, 300), false);
  });

  it('InputManager merges touch controls cleanly and respects single-frame jump/shoot queues', () => {
    const input = new InputManager({ target: null });
    input.setTouchInput({ right: true, jump: true, shoot: true, swing: true });

    const frame1 = input.consumeFrameInput();
    assert.equal(frame1.right, true);
    assert.equal(frame1.jumpJustPressed, true);
    assert.equal(frame1.shootJustPressed, true);
    assert.equal(frame1.swingHeld, true);

    const frame2 = input.consumeFrameInput();
    assert.equal(frame2.right, true);
    assert.equal(frame2.jumpJustPressed, false);
    assert.equal(frame2.shootJustPressed, false);

    input.destroy();
  });
});
