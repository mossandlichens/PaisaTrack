import plugin from 'tailwindcss/plugin';
import { cssVariables } from './src/lib/tokens.js';

const v = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: v('paper'),
        surface: { DEFAULT: v('surface'), 2: v('surface-2') },
        ink: v('ink'),
        muted: v('muted'),
        line: { DEFAULT: v('line'), soft: v('line-soft'), control: v('line-control') },
        brand: {
          DEFAULT: v('brand'),
          dark: v('brand-hover'),
          text: v('brand-text'),
          soft: v('brand-soft'),
          'soft-text': v('brand-soft-text'),
        },
        'on-brand': v('on-brand'),
        saffron: {
          DEFAULT: '#E8590C',
          text: v('warn-text'),
          soft: v('warn-soft'),
          line: v('warn-line'),
          deep: v('warn-deep'),
        },
        danger: { DEFAULT: v('danger'), hover: v('danger-hover') },
        'on-danger': v('on-danger'),
        sidebar: { DEFAULT: v('sidebar'), 2: v('sidebar-2'), text: v('sidebar-text') },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({ ':root': { ...cssVariables('light'), colorScheme: 'light' } });
      addBase({ '.dark': { ...cssVariables('dark'), colorScheme: 'dark' } });
    }),
  ],
};
