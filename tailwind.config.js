/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FFFEF9',
          100: '#FDF8E7', // Light pastel yellow primary background
          200: '#F7EFD4', // Soft buttercream surface
          300: '#EFE3BE',
        },
        blush: {
          50: '#FCF4F3',
          100: '#F6E4E1',
          200: '#EBCBC6',
        },
        sage: {
          50: '#F2F6F2',
          100: '#E2ECE3',
          200: '#C9DBC9',
        },
        lavender: {
          50: '#F5F2F9',
          100: '#EAE3F2',
          200: '#D6C8E6',
        },
        peach: {
          100: '#FAE8DA',
        },
        ink: {
          DEFAULT: '#2D2926', // Warm charcoal cocoa for high contrast & elegance
          soft: '#5A524C',
          muted: '#867B72',
        },
        line: '#E4DAC4',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '0.18em',
      },
    },
  },
  plugins: [],
};
