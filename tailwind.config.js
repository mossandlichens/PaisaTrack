/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#0F6B53', dark: '#0A4F3D', soft: '#DDEFE8' },
        saffron: {
          DEFAULT: '#E8590C',
          text: '#9A3A07',
          deep: '#7A2E05',
          soft: '#FDEBDD',
          line: '#F5C6A5',
        },
        ink: { DEFAULT: '#16181D', 2: '#2A2D35', 3: '#3D414B' },
        paper: '#F6F5F1',
        muted: '#5C5F66',
        line: { DEFAULT: '#E7E4DD', soft: '#F0EEE8', control: '#8A867E' },
        danger: '#B42318',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
