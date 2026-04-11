/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50:  '#fdfaf7',
          100: '#faf3eb',
          200: '#f5e6d3',
          300: '#edd5b7',
          400: '#e0bc8f',
          500: '#d4a26a',
        },
        blush: {
          50:  '#fff5f7',
          100: '#ffe0e6',
          200: '#ffc0cc',
          300: '#ff96aa',
          400: '#ff6b84',
          500: '#ff4060',
        },
      },
      fontFamily: {
        // Tailwind utility classes: font-display, font-body, font-accent
        // (also keep serif/sans for backward compat with pre-existing components)
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body:    ['"DM Sans"', 'sans-serif'],
        accent:  ['"Dancing Script"', 'cursive'],
        serif:   ['"Playfair Display"', 'Georgia', 'serif'],
        sans:    ['"DM Sans"', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'float': 'float 3s ease-in-out infinite',
        'shimmer': 'shimmer 1.5s infinite',
      },
      keyframes: {
        fadeIn:  { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: { '0%': { transform: 'translateY(20px)', opacity: 0 }, '100%': { transform: 'translateY(0)', opacity: 1 } },
        float:   { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
    },
  },
  plugins: [],
};
