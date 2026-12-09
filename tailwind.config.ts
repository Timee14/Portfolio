import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#07080F',
        hud: '#0D101B',
        'spider-red': '#FF003C',
        'electric-blue': '#168BFF',
        'holo-cyan': '#00D9FF',
        'comic-yellow': '#FFCC00',
        'ink-primary': '#F5F7FA',
        'ink-secondary': '#94A3B8',
      },
      fontFamily: {
        comic: ['Bangers', 'Anton', 'sans-serif'],
        display: ['Anton', 'Bangers', 'sans-serif'],
        sans: ['Space Grotesk', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'hud-cyan': '0 0 18px rgba(0, 217, 255, 0.16), inset 0 1px 0 rgba(0, 217, 255, 0.18)',
        'hud-red': '0 0 18px rgba(255, 0, 60, 0.18), inset 0 1px 0 rgba(255, 0, 60, 0.2)',
        'hud-blue': '0 0 18px rgba(22, 139, 255, 0.18), inset 0 1px 0 rgba(22, 139, 255, 0.2)',
        'comic-hard': '4px 4px 0px #050810',
        'comic-yellow': '4px 4px 0px #FFCC00',
        'comic-red': '4px 4px 0px #FF003C',
      },
      keyframes: {
        'scan-sweep': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        'border-trace': {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        'slow-spin': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'slow-spin-reverse': {
          '0%': { transform: 'rotate(360deg)' },
          '100%': { transform: 'rotate(0deg)' },
        },
      },
      animation: {
        'scan-sweep': 'scan-sweep 9s linear infinite',
        'border-trace': 'border-trace 6s ease infinite',
        'slow-spin': 'slow-spin 28s linear infinite',
        'slow-spin-reverse': 'slow-spin-reverse 20s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
