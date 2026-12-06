import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        deep: 'var(--bg-deep)',
        soft: 'var(--bg-soft)',
        primary: 'var(--primary)',
        'primary-ink': 'var(--primary-ink)',
        accent: 'var(--accent)',
        'accent-ink': 'var(--accent-ink)',
        ink: 'var(--text)',
        muted: 'var(--muted)',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
