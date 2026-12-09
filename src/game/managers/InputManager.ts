import type { TouchInputState } from '../types';

export interface InputSnapshot {
  left: boolean;
  right: boolean;
  jumpJustPressed: boolean;
  jumpHeld: boolean;
  swingHeld: boolean;
  shootJustPressed: boolean;
}

/**
 * Unified Keyboard & Touch Input Manager with clean listener teardown.
 */
export class InputManager {
  private readonly keysDown = new Set<string>();
  private jumpQueued = false;
  private shootQueued = false;
  private prevTouchJump = false;
  private prevTouchShoot = false;
  private touchState: TouchInputState = {
    left: false,
    right: false,
    jump: false,
    swing: false,
    shoot: false,
  };

  private readonly onPauseToggle?: () => void;
  private readonly onEscape?: () => void;
  private readonly target: Window | null;

  constructor(options: {
    target?: Window | null;
    onPauseToggle?: () => void;
    onEscape?: () => void;
  } = {}) {
    this.target = options.target !== undefined ? options.target : typeof window !== 'undefined' ? window : null;
    this.onPauseToggle = options.onPauseToggle;
    this.onEscape = options.onEscape;

    if (this.target) {
      this.target.addEventListener('keydown', this.handleKeyDown);
      this.target.addEventListener('keyup', this.handleKeyUp);
      this.target.addEventListener('blur', this.handleWindowBlur);
    }
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;

    // Prevent page scrolling when pressing Space or Arrow keys inside active game
    if (
      code === 'Space' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
      if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
        e.preventDefault();
      }
    }

    if (code === 'KeyP' && !e.repeat) {
      this.onPauseToggle?.();
      return;
    }

    if (code === 'Escape' && !e.repeat) {
      this.onEscape?.();
      return;
    }

    if ((code === 'Space' || code === 'ArrowUp' || code === 'KeyW') && !e.repeat) {
      this.jumpQueued = true;
    }

    if (code === 'KeyF' && !e.repeat) {
      this.shootQueued = true;
    }

    this.keysDown.add(code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keysDown.delete(e.code);
  };

  private handleWindowBlur = (): void => {
    this.keysDown.clear();
  };

  setTouchInput(next: Partial<TouchInputState>): void {
    this.touchState = { ...this.touchState, ...next };
    if (this.touchState.jump && !this.prevTouchJump) {
      this.jumpQueued = true;
    }
    if (this.touchState.shoot && !this.prevTouchShoot) {
      this.shootQueued = true;
    }
    this.prevTouchJump = this.touchState.jump;
    this.prevTouchShoot = this.touchState.shoot;
  }

  consumeFrameInput(): InputSnapshot {
    const left =
      this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft') || this.touchState.left;
    const right =
      this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight') || this.touchState.right;
    const jumpHeld =
      this.keysDown.has('Space') ||
      this.keysDown.has('ArrowUp') ||
      this.keysDown.has('KeyW') ||
      this.touchState.jump;
    const swingHeld = this.keysDown.has('KeyE') || this.touchState.swing;

    const snapshot: InputSnapshot = {
      left,
      right,
      jumpJustPressed: this.jumpQueued,
      jumpHeld,
      swingHeld,
      shootJustPressed: this.shootQueued,
    };

    this.jumpQueued = false;
    this.shootQueued = false;
    return snapshot;
  }

  destroy(): void {
    if (this.target) {
      this.target.removeEventListener('keydown', this.handleKeyDown);
      this.target.removeEventListener('keyup', this.handleKeyUp);
      this.target.removeEventListener('blur', this.handleWindowBlur);
    }
    this.keysDown.clear();
  }
}
