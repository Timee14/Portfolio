import { useCallback, useEffect, useState } from 'react';

export type SpiderThemeId = 'classic' | 'stark' | 'symbiote' | 'spiderverse';

export interface SpiderThemeOption {
  id: SpiderThemeId;
  label: string;
  subtitle: string;
  swatches: [string, string];
}

export const SPIDER_THEMES: readonly SpiderThemeOption[] = [
  {
    id: 'classic',
    label: 'Classic Spider-Man',
    subtitle: 'Red & Blue',
    swatches: ['#FF003C', '#0084FF'],
  },
  {
    id: 'stark',
    label: 'Stark HUD',
    subtitle: 'Dark Navy & Cyan',
    swatches: ['#0A192F', '#22D3EE'],
  },
  {
    id: 'symbiote',
    label: 'Symbiote',
    subtitle: 'Black & Silver',
    swatches: ['#111116', '#E2E8F0'],
  },
  {
    id: 'spiderverse',
    label: 'Spider-Verse',
    subtitle: 'Purple, Pink & Electric Blue',
    swatches: ['#FF2A85', '#3B82F6'],
  },
] as const;

const THEME_STORAGE_KEY = 'spider_os_theme';
const PRO_MODE_STORAGE_KEY = 'spider_os_pro_mode';
const SOUND_STORAGE_KEY = 'spider_os_sound_enabled';

const VALID_THEMES = new Set<SpiderThemeId>(['classic', 'stark', 'symbiote', 'spiderverse']);

export function getInitialTheme(): SpiderThemeId {
  try {
    const saved = globalThis.localStorage?.getItem(THEME_STORAGE_KEY) as SpiderThemeId | null;
    if (saved && VALID_THEMES.has(saved)) return saved;
  } catch {
    // ignore storage restriction
  }
  return 'classic';
}

export function getInitialProMode(): boolean {
  try {
    return globalThis.localStorage?.getItem(PRO_MODE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function getInitialSoundEnabled(): boolean {
  // Always OFF by default unless user explicitly opted in
  try {
    return globalThis.localStorage?.getItem(SOUND_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function useSpiderPreferences() {
  const [theme, setThemeState] = useState<SpiderThemeId>(getInitialTheme);
  const [proMode, setProModeState] = useState<boolean>(getInitialProMode);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(getInitialSoundEnabled);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      globalThis.localStorage?.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.proMode = proMode ? 'true' : 'false';
    try {
      globalThis.localStorage?.setItem(PRO_MODE_STORAGE_KEY, String(proMode));
    } catch {
      // ignore
    }
  }, [proMode]);

  useEffect(() => {
    try {
      globalThis.localStorage?.setItem(SOUND_STORAGE_KEY, String(soundEnabled));
    } catch {
      // ignore
    }
  }, [soundEnabled]);

  const setTheme = useCallback((nextTheme: SpiderThemeId) => {
    setThemeState(nextTheme);
  }, []);

  const toggleProMode = useCallback(() => {
    setProModeState((prev) => !prev);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabledState((prev) => !prev);
  }, []);

  return {
    theme,
    setTheme,
    proMode,
    toggleProMode,
    soundEnabled,
    toggleSound,
  };
}
