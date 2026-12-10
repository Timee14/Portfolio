import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: 'rgb(var(--sv-bg-void-rgb) / <alpha-value>)',
        hud: 'rgb(var(--sv-bg-hud-rgb) / <alpha-value>)',
        'spider-red': 'rgb(var(--sv-spider-red-rgb) / <alpha-value>)',
        'electric-blue': 'rgb(var(--sv-electric-blue-rgb) / <alpha-value>)',
        'holo-cyan': 'rgb(var(--sv-holo-cyan-rgb) / <alpha-value>)',
        'comic-yellow': 'rgb(var(--sv-comic-yellow-rgb) / <alpha-value>)',
        'ink-primary': 'rgb(var(--sv-text-primary-rgb) / <alpha-value>)',
        'ink-secondary': 'rgb(var(--sv-text-secondary-rgb) / <alpha-value>)',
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
