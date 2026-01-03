import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: '',
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      colors: {
        arena: {
          bg: '#1a1a2e',
          grid: '#16213e',
          border: '#0f3460',
        },
      },
      fontFamily: {
        game: ['Fredoka One', 'cursive'],
        pixel: ['Press Start 2P', 'monospace'],
      },
    },
  },
  plugins: [],
}

export default config
