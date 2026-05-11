/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#C94B4B', // Primary Red
        cream: '#EAE3C3',
        sage: '#98B6A1',
        teal: '#3B7B7A',
        dark: '#414643'
      },
      boxShadow: {
        glass: '0 20px 50px rgba(0,0,0,0.35)',
        soft: '0 10px 30px rgba(0,0,0,0.18)'
      },
      borderRadius: {
        xl2: '1.25rem'
      },
      backdropBlur: {
        glass: '18px'
      },
      keyframes: {
        floaty: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' }
        },
        shimmer: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '100% 50%' }
        }
      },
      animation: {
        floaty: 'floaty 6s ease-in-out infinite',
        shimmer: 'shimmer 8s ease-in-out infinite'
      }
    }
  },
  plugins: [require('@tailwindcss/forms')]
};

