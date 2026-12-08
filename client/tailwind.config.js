import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        saroy: {
          black: '#0F0E0D',
          coal: '#1C1612',
          wood: '#2A211B',
          line: '#3A2F27',
          gold: '#C9A24A',
          goldLt: '#E3C77F',
          goldDk: '#9E7C2F',
          cream: '#F5EFE6',
          muted: '#B3A898',
          terra: '#C4553A',
          olive: '#4F8A5B',
          amber: '#D98A3D',
          paper: '#FBF8F2',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'Menlo', 'monospace'],
      },
      fontSize: {
        display: ['64px', { lineHeight: '72px' }],
        'display-sm': ['44px', { lineHeight: '52px' }],
        h1: ['40px', { lineHeight: '48px' }],
        h2: ['32px', { lineHeight: '40px' }],
        h3: ['24px', { lineHeight: '32px' }],
        h4: ['20px', { lineHeight: '28px' }],
        caption: ['12px', { lineHeight: '16px', letterSpacing: '0.12em' }],
      },
      borderRadius: { card: '20px', modal: '24px', ctl: '12px' },
      boxShadow: {
        card: '0 10px 30px -10px rgba(0,0,0,.6)',
        'gold-glow': '0 0 0 1px rgba(201,162,74,.35), 0 8px 30px -8px rgba(201,162,74,.35)',
      },
      maxWidth: { content: '1280px' },
      keyframes: {
        pulseRing: { '0%': { boxShadow: '0 0 0 0 rgba(79,138,91,.6)' }, '100%': { boxShadow: '0 0 0 10px rgba(79,138,91,0)' } },
        pulseGold: { '0%': { boxShadow: '0 0 0 0 rgba(201,162,74,.6)' }, '100%': { boxShadow: '0 0 0 12px rgba(201,162,74,0)' } },
        shake: { '10%,90%': { transform: 'translateX(-2px)' }, '20%,80%': { transform: 'translateX(4px)' }, '30%,50%,70%': { transform: 'translateX(-8px)' }, '40%,60%': { transform: 'translateX(8px)' } },
        blink: { '0%,100%': { opacity: '1' }, '50%': { opacity: '.45' } },
        flash: { '0%': { backgroundColor: 'rgba(201,162,74,.25)' }, '100%': { backgroundColor: 'transparent' } },
        scrollDot: { '0%': { transform: 'translateY(0)', opacity: '1' }, '100%': { transform: 'translateY(14px)', opacity: '0' } },
      },
      animation: {
        'pulse-ring': 'pulseRing 1.4s ease-out infinite',
        'pulse-gold': 'pulseGold 1.6s ease-out infinite',
        shake: 'shake .5s both',
        blink: 'blink 1.6s ease-in-out infinite',
        flash: 'flash 3s ease-out',
        'scroll-dot': 'scrollDot 1.6s ease-out infinite',
      },
    },
  },
  plugins: [forms],
};
