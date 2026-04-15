/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      animation: {
        'call-in': 'callIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'fade-out': 'fadeOut 0.3s ease-in forwards',
        'blink': 'blink 1.2s ease-in-out infinite',
        'slide-in': 'slideIn 0.4s ease-out',
      },
      keyframes: {
        callIn: {
          '0%': { transform: 'scale(0.5) translateY(-50px)', opacity: 0 },
          '100%': { transform: 'scale(1) translateY(0)', opacity: 1 },
        },
        fadeOut: { '100%': { opacity: 0 } },
        blink: { '0%, 100%': { opacity: 1 }, '50%': { opacity: 0.4 } },
        slideIn: { '0%': { transform: 'translateX(-30px)', opacity: 0 }, '100%': { transform: 'translateX(0)', opacity: 1 } },
      },
    },
  },
  plugins: [],
};
