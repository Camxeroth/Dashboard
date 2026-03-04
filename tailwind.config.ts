import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          dark: 'var(--color-primary-dark)',
          DEFAULT: 'var(--color-primary)',
          light: 'var(--color-primary-light)',
        },
        background: 'var(--color-background)',
        surface: 'var(--color-surface)',
        text: {
          main: 'var(--color-text-main)',
          muted: 'var(--color-text-muted)',
        },
        border: 'var(--color-border)',
      },
    },
  },
  plugins: [],
} satisfies Config;
