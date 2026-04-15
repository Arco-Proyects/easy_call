/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      fontSize: {
        // Kiosk requires minimum 22px for instructional text
        'kiosk-sm': ['18px', '1.5'],
        'kiosk-base': ['22px', '1.5'],
        'kiosk-lg': ['28px', '1.3'],
        'kiosk-xl': ['36px', '1.2'],
        'kiosk-2xl': ['48px', '1.1'],
        'kiosk-ticket': ['80px', '1'],
      },
      minHeight: { touch: '80px' },
      minWidth: { touch: '80px' },
      animation: {
        'bounce-in': 'bounceIn 0.4s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 3s infinite',
      },
      keyframes: {
        bounceIn: {
          '0%': { transform: 'scale(0.8)', opacity: 0 },
          '70%': { transform: 'scale(1.05)' },
          '100%': { transform: 'scale(1)', opacity: 1 },
        },
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: { '0%': { transform: 'translateY(20px)', opacity: 0 }, '100%': { transform: 'translateY(0)', opacity: 1 } },
      },
    },
  },
  plugins: [],
};
